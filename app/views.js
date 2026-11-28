"use strict";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const dateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const monthAbbreviation = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

function money(cents) {
  return usd.format(cents / 100);
}

function escapeHtml(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function monthName(month) {
  return monthFormatter.format(new Date(month + "-01T12:00:00Z"));
}

function shortDate(date) {
  return dateFormatter.format(new Date(date + "T12:00:00Z"));
}

function measure(value, total) {
  return total > 0 ? Math.min(100, Math.max(0, value / total * 100)) : 0;
}

function categoryOptions(includeAll = false) {
  const all = includeAll ? '<option value="">All categories</option>' : "";
  return all + Object.entries(categories).map(([key, category]) =>
    '<option value="' + key + '">' + category.label + '</option>').join("");
}

function categoryTag(key) {
  const category = categories[key];
  return `<span class="category-tag"><i style="--category:${category.color}"></i>${category.label}</span>`;
}

function bar(value, total, color = "var(--forest)") {
  return `<span class="track" aria-hidden="true"><i style="--fill:${measure(value, total)}%;--bar:${color}"></i></span>`;
}

function pageHeading(section, title, description) {
  return `<div class="page-heading"><p class="eyebrow">${section}</p><h1>${title}</h1><p class="page-description">${description}</p></div>`;
}

function envelopePanel(expense, categoryTotals) {
  const segments = expenseCategories.map(key => {
    const category = categories[key];
    return `<i style="--weight:${categoryTotals[key]};--category:${category.color}"></i>`;
  }).join("");
  const budget = expenseCategories.reduce((sum, key) => sum + categories[key].budget, 0);

  return `<section class="panel envelopes" aria-labelledby="envelope-title">
    <div class="panel-heading">
      <div><h2 id="envelope-title">Spending envelopes</h2><p>Where the money went this month</p></div>
      <div class="panel-total"><strong>${money(expense)}</strong><small>of ${money(budget)} budgeted</small></div>
    </div>
    <div class="distribution" aria-hidden="true">${segments}</div>
    <div class="envelope-list">${expenseCategories.map(key => {
      const category = categories[key];
      const spent = categoryTotals[key];
      return `<div class="envelope">
        ${categoryTag(key)}
        <span class="envelope-bar">${bar(spent, category.budget, category.color)}</span>
        <span class="envelope-amount${spent > category.budget ? " over" : ""}"><strong>${money(spent)}</strong><small> / ${money(category.budget)}</small></span>
      </div>`;
    }).join("")}</div>
    <div class="envelope-footer"><span>${expense > budget ? "Over monthly budget" : "Left in monthly budget"}</span><strong>${money(Math.abs(budget - expense))}</strong></div>
  </section>`;
}

function billDate(date) {
  const parsed = new Date(date + "T12:00:00Z");
  return `<time class="date-tile" datetime="${date}"><span>${monthAbbreviation.format(parsed)}</span><strong>${parsed.getUTCDate()}</strong></time>`;
}

function billSnapshot(bills) {
  return `<section class="panel bill-preview" aria-labelledby="upcoming-title">
    <div class="panel-heading"><div><h2 id="upcoming-title">Coming up</h2><p>${bills.length ? `${bills.length} unpaid ${bills.length === 1 ? "bill" : "bills"} this month` : "No unpaid bills this month"}</p></div><a class="text-link" href="#/bills">View bills</a></div>
    ${bills.slice(0, 3).map(bill => `<div class="bill-peek">
      ${billDate(bill.date)}<strong>${escapeHtml(bill.name)}</strong><span>${money(bill.amount)}</span>
    </div>`).join("")}
    <div class="preview-total"><span>Total still due</span><strong>${money(bills.reduce((sum, bill) => sum + bill.amount, 0))}</strong></div>
  </section>`;
}

function dashboardView(month, totals, bills, goals) {
  const monthOnly = monthName(month).split(" ")[0];
  const remaining = totals.income - totals.expense;
  const unpaid = bills.filter(bill => !bill.paid);
  const due = unpaid.reduce((sum, bill) => sum + bill.amount, 0);
  const rate = totals.income ? Math.round(100 * remaining / totals.income) + "%" : "—";
  return `${pageHeading("Monthly overview", monthOnly + " at a glance", "Cash flow, spending limits, and what’s due next.")}
    <section class="balance-card" aria-label="Monthly cash flow">
      <div class="balance-lead">
        <span class="balance-label"><i aria-hidden="true"></i> Remaining balance</span>
        <strong id="remaining">${money(remaining)}</strong>
        <span class="balance-note">${due ? money(remaining - due) + " after unpaid bills" : "Income left after recorded spending"}</span>
      </div>
      <dl class="balance-stats">
        <div><dt>Income</dt><dd id="income">${money(totals.income)}</dd></div>
        <div><dt>Spending</dt><dd id="spending">${money(totals.expense)}</dd></div>
        <div><dt>Savings rate</dt><dd>${rate}</dd></div>
      </dl>
    </section>
    <div class="dashboard-grid">
      ${envelopePanel(totals.expense, totals.categoryTotals)}
      <div class="dashboard-side">
        ${billSnapshot(unpaid)}
        <section class="savings-preview">
          <span class="savings-icon" aria-hidden="true">✦</span>
          <div><h2>Savings goals</h2><p><strong>${money(goals.reduce((sum, goal) => sum + goal.amount, 0))}</strong> across ${goals.length} goals</p></div>
          <a href="#/goals" class="text-link">View goals</a>
        </section>
      </div>
    </div>`;
}

function transactionRows(rows) {
  if (!rows.length) {
    return '<tr><td colspan="4" class="table-empty">No transactions match this view.</td></tr>';
  }
  return rows.map(row => `<tr>
    <td class="transaction-date"><time datetime="${row.date}">${shortDate(row.date)}</time></td>
    <td class="transaction-name">${escapeHtml(row.name)}</td>
    <td>${categoryTag(row.category)}</td>
    <td class="transaction-amount ${row.category === "income" ? "positive" : ""}">${row.category === "income" ? "+" : "−"}${money(row.amount)}</td>
  </tr>`).join("");
}

function transactionsView() {
  return `${pageHeading("Transaction ledger", "Transactions", "Every deposit and purchase in your selected month.")}
    <section class="panel ledger" aria-label="Monthly transactions">
      <div class="filter-bar">
        <label>Search transactions<input type="search" id="search" placeholder="Search by description"></label>
        <label>Category<select id="category-filter">${categoryOptions(true)}</select></label>
        <p id="result-count" aria-live="polite"></p>
      </div>
      <table><thead><tr><th scope="col">Date</th><th scope="col">Description</th><th scope="col">Category</th><th scope="col">Amount</th></tr></thead>
      <tbody id="transaction-rows"></tbody></table>
    </section>`;
}

function billsView(bills) {
  const due = bills.filter(bill => !bill.paid);
  const unpaid = due.reduce((sum, bill) => sum + bill.amount, 0);
  const settled = bills.filter(bill => bill.paid).reduce((sum, bill) => sum + bill.amount, 0);
  return `${pageHeading("Bill calendar", "Bills & due dates", "Mark a bill paid to record it in the transaction ledger.")}
    <div class="summary-strip">
      <div><span>Still to pay</span><strong>${money(unpaid)}</strong></div>
      <div><span>Paid this month</span><strong>${money(settled)}</strong></div>
      <div><span>Next due date</span><strong>${due.length ? shortDate(due[0].date) : "All clear"}</strong></div>
    </div>
    <section class="panel bill-list" aria-labelledby="bill-list-title">
      <div class="panel-heading"><div><h2 id="bill-list-title">Payment schedule</h2><p>${bills.length} scheduled ${bills.length === 1 ? "bill" : "bills"}</p></div></div>
      ${bills.map(bill => `<div class="bill-row">
        ${billDate(bill.date)}
        <div class="bill-name"><strong>${escapeHtml(bill.name)}</strong>${categoryTag(bill.category)}</div>
        <strong class="bill-amount">${money(bill.amount)}</strong>
        <button class="secondary${bill.paid ? " paid" : ""}" type="button" data-bill="${bill.id}" aria-label="${bill.paid ? "Undo payment for" : "Mark as paid:"} ${escapeHtml(bill.name)}">${bill.paid ? "✓ Paid · undo" : "Mark as paid"}</button>
      </div>`).join("") || '<p class="panel-empty">No bills are scheduled for this month.</p>'}
    </section>`;
}

function goalsView(goals) {
  const saved = goals.reduce((sum, goal) => sum + goal.amount, 0);
  const target = goals.reduce((sum, goal) => sum + goal.target, 0);
  return `${pageHeading("Savings planner", "Savings goals", "Track money set aside for your household’s plans. Goals carry across months.")}
    <div class="summary-strip">
      <div><span>Total saved</span><strong>${money(saved)}</strong></div>
      <div><span>Combined targets</span><strong>${money(target)}</strong></div>
      <div><span>Still to save</span><strong>${money(goals.reduce((sum, goal) => sum + Math.max(0, goal.target - goal.amount), 0))}</strong></div>
    </div>
    <div class="goals-grid">${goals.map(goal => {
      const progress = Math.floor(measure(goal.amount, goal.target));
      return `<section class="panel goal-card ${goal.color}">
        <span class="goal-symbol" aria-hidden="true">${goal.symbol}</span>
        <h2>${escapeHtml(goal.name)}</h2><p>${escapeHtml(goal.subtitle)}</p>
        <div class="goal-amount"><strong>${money(goal.amount)}</strong><span>${progress}%</span></div>
        ${bar(goal.amount, goal.target, "var(--goal)")}
        <div class="goal-target">Target ${money(goal.target)}</div>
        <form class="goal-form" data-goal="${goal.id}">
          <label>Contribution ($)<input type="number" name="amount" min="0.01" max="9999999" step="0.01" inputmode="decimal" required aria-label="Contribution to ${escapeHtml(goal.name)} in dollars"></label>
          <button class="secondary" type="submit">Add to goal</button>
        </form>
      </section>`;
    }).join("")}</div>`;
}
