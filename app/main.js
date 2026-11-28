"use strict";

const storageKey = "hearth-ledger-budget-v1";
const content = document.querySelector("#content");
const monthLabel = document.querySelector("#month-label");
const period = document.querySelector(".period");
const dialog = document.querySelector("#transaction-dialog");
const transactionForm = document.querySelector("#transaction-form");
const statusRegion = document.querySelector("#status");
const routes = { "#/": "dashboard", "#/transactions": "transactions", "#/bills": "bills", "#/goals": "goals" };
let currentMonth = DEMO_MONTH;
let currentPage;
let toastTimer;
let storageAvailable = true;
let budgetState = restoreBudget();

function restoreBudget() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.transactions) && Array.isArray(saved.bills) && Array.isArray(saved.goals)) {
      return saved;
    }
  } catch {
    // A fresh sample remains available when storage is unreadable.
  }
  return seedBudget();
}

function persistBudget() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(budgetState));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

function announce(message) {
  statusRegion.textContent = storageAvailable ? message : message + " Browser storage is unavailable.";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { statusRegion.textContent = ""; }, 4200);
}

function transactionsInMonth() {
  return budgetState.transactions.filter(row => row.date.startsWith(currentMonth + "-"))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id, "en", { numeric: true }));
}

function totalsFor(rows) {
  const categoryTotals = Object.fromEntries(expenseCategories.map(key => [key, 0]));
  let income = 0;
  let expense = 0;
  for (const row of rows) {
    if (row.category === "income") {
      income += row.amount;
    } else {
      expense += row.amount;
      categoryTotals[row.category] += row.amount;
    }
  }
  return { income, expense, categoryTotals };
}

function billsInMonth() {
  return budgetState.bills.filter(bill => bill.date.startsWith(currentMonth + "-"))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function updateTransactions() {
  const query = document.querySelector("#search").value.trim().toLocaleLowerCase();
  const category = document.querySelector("#category-filter").value;
  const rows = transactionsInMonth().filter(row =>
    (!category || row.category === category) && row.name.toLocaleLowerCase().includes(query));
  document.querySelector("#transaction-rows").innerHTML = transactionRows(rows);
  document.querySelector("#result-count").textContent = rows.length + (rows.length === 1 ? " transaction" : " transactions");
}

function renderPage() {
  monthLabel.textContent = monthName(currentMonth);
  const bills = billsInMonth();
  if (currentPage === "transactions") {
    const search = document.querySelector("#search")?.value || "";
    const category = document.querySelector("#category-filter")?.value || "";
    content.innerHTML = transactionsView();
    document.querySelector("#search").value = search;
    document.querySelector("#category-filter").value = category;
    updateTransactions();
  } else if (currentPage === "bills") {
    content.innerHTML = billsView(bills);
  } else if (currentPage === "goals") {
    content.innerHTML = goalsView(budgetState.goals);
  } else {
    content.innerHTML = dashboardView(currentMonth, totalsFor(transactionsInMonth()), bills, budgetState.goals);
  }
  window.__shotReady = true;
}

function openPage() {
  currentPage = Object.hasOwn(routes, location.hash) ? routes[location.hash] : "dashboard";
  period.hidden = currentPage === "goals";
  document.querySelectorAll(".navigation a").forEach(link => {
    if (link.dataset.page === currentPage) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  renderPage();
  window.scrollTo(0, 0);
}

function shiftMonth(step) {
  const date = new Date(currentMonth + "-01T12:00:00Z");
  date.setUTCMonth(date.getUTCMonth() + step);
  const year = date.getUTCFullYear();
  if (year < 1900 || year > 9999) return;
  currentMonth = date.toISOString().slice(0, 7);
  renderPage();
}

function refreshFormCategory() {
  const income = transactionForm.elements.type.value === "income";
  const selector = transactionForm.elements.category;
  selector.innerHTML = (income ? ["income"] : expenseCategories).map(key =>
    `<option value="${key}">${categories[key].label}</option>`).join("");
  selector.value = income ? "income" : "groceries";
}

function openTransaction() {
  transactionForm.reset();
  transactionForm.elements.name.setCustomValidity("");
  refreshFormCategory();
  transactionForm.elements.date.value = currentMonth === DEMO_MONTH ? DEMO_DATE : currentMonth + "-01";
  dialog.showModal();
  transactionForm.elements.name.focus();
}

function recordTransaction(event) {
  event.preventDefault();
  const fields = new FormData(transactionForm);
  const name = fields.get("name").trim();
  if (!name) {
    transactionForm.elements.name.setCustomValidity("Enter a transaction description.");
    transactionForm.elements.name.reportValidity();
    return;
  }
  const date = fields.get("date");
  const category = fields.get("category");
  const amount = Math.round(Number(fields.get("amount")) * 100);
  budgetState.transactions.push({ id: "entry-" + Date.now() + "-" + budgetState.transactions.length, name, date, category, amount });
  persistBudget();
  currentMonth = date.slice(0, 7);
  dialog.close();
  renderPage();
  announce("Transaction recorded.");
}

function changeBill(id) {
  const bill = budgetState.bills.find(item => item.id === id);
  if (!bill) return;
  const transactionId = "payment-" + bill.id;
  bill.paid = !bill.paid;
  if (bill.paid) {
    const { name, date, category, amount } = bill;
    budgetState.transactions.push({ id: transactionId, name, date, category, amount });
  } else {
    budgetState.transactions = budgetState.transactions.filter(row => row.id !== transactionId);
  }
  persistBudget();
  renderPage();
  content.querySelector(`[data-bill="${bill.id}"]`)?.focus();
  announce(bill.paid ? "Bill marked paid and recorded in the ledger." : "Payment removed from the ledger.");
}

function contribute(event) {
  const form = event.target.closest("[data-goal]");
  if (!form) return;
  event.preventDefault();
  const goal = budgetState.goals.find(item => item.id === form.dataset.goal);
  if (!goal) return;
  const amount = Math.round(Number(new FormData(form).get("amount")) * 100);
  goal.amount += amount;
  persistBudget();
  renderPage();
  content.querySelector(`[data-goal="${goal.id}"] input`)?.focus();
  announce(money(amount) + " added to " + goal.name + ".");
}

period.addEventListener("click", event => {
  const button = event.target.closest("[data-step]");
  if (button) shiftMonth(Number(button.dataset.step));
});

document.querySelector("#add-transaction").addEventListener("click", openTransaction);
dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
transactionForm.addEventListener("submit", recordTransaction);
transactionForm.addEventListener("change", event => {
  if (event.target.name === "type") refreshFormCategory();
});
transactionForm.elements.name.addEventListener("input", event => event.target.setCustomValidity(""));
content.addEventListener("input", event => {
  if (event.target.id === "search") updateTransactions();
});
content.addEventListener("change", event => {
  if (event.target.id === "category-filter") updateTransactions();
});
content.addEventListener("click", event => {
  const button = event.target.closest("[data-bill]");
  if (button) changeBill(button.dataset.bill);
});
content.addEventListener("submit", contribute);
window.addEventListener("hashchange", openPage);
openPage();
