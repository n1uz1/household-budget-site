"use strict";

const DEMO_MONTH = "2026-11";
const DEMO_DATE = "2026-11-28";

const categories = {
  housing: { label: "Housing", budget: 190000, color: "#476b55" },
  groceries: { label: "Groceries", budget: 72000, color: "#80905d" },
  utilities: { label: "Utilities", budget: 35000, color: "#c29458" },
  transport: { label: "Transport", budget: 34000, color: "#66888a" },
  dining: { label: "Dining", budget: 28000, color: "#bc745b" },
  kids: { label: "Kids", budget: 42000, color: "#a687a0" },
  fun: { label: "Fun", budget: 22000, color: "#9f8b65" },
  income: { label: "Income", color: "#476b55" }
};

const expenseCategories = Object.keys(categories).filter(key => key !== "income");

function seedBudget() {
  const entries = [
    ["2026-11-01", "November rent", 182500, "housing"],
    ["2026-11-02", "Market Street Grocer", 12463, "groceries"],
    ["2026-11-03", "School lunch account", 6500, "kids"],
    ["2026-11-04", "Fuel at Oak Street", 4860, "transport"],
    ["2026-11-05", "Fiber internet", 6500, "utilities"],
    ["2026-11-06", "Alex · payroll", 315000, "income"],
    ["2026-11-06", "Friday pizza", 4250, "dining"],
    ["2026-11-07", "Swimming lessons", 12900, "kids"],
    ["2026-11-08", "Neighborhood produce stand", 5892, "groceries"],
    ["2026-11-09", "Bus pass reload", 4800, "transport"],
    ["2026-11-10", "River City Electric", 11284, "utilities"],
    ["2026-11-11", "Library book sale", 1850, "fun"],
    ["2026-11-12", "Market Street Grocer", 15431, "groceries"],
    ["2026-11-13", "Morgan · payroll", 220000, "income"],
    ["2026-11-14", "Weekend matinee", 3600, "fun"],
    ["2026-11-15", "Breakfast at Juniper", 6180, "dining"],
    ["2026-11-16", "Corner bakery", 1975, "groceries"],
    ["2026-11-17", "School field trip", 3800, "kids"],
    ["2026-11-19", "Water and sewer", 5290, "utilities"],
    ["2026-11-20", "FreshMart pantry restock", 17642, "groceries"],
    ["2026-11-21", "Fuel at Oak Street", 5125, "transport"],
    ["2026-11-22", "Takeout noodles", 5470, "dining"],
    ["2026-11-23", "School winter fundraiser", 4500, "kids"],
    ["2026-11-25", "Bike tune-up", 6800, "transport"],
    ["2026-11-26", "Weekly produce box", 6825, "groceries"],
    ["2026-11-27", "Botanical garden tickets", 4800, "fun"],
    ["2026-11-28", "Household mobile plan", 7800, "utilities"],
    ["2026-10-01", "October rent", 182500, "housing"],
    ["2026-10-06", "Alex · payroll", 315000, "income"],
    ["2026-10-09", "Grocery shops", 62136, "groceries"],
    ["2026-10-13", "Morgan · payroll", 220000, "income"],
    ["2026-10-15", "Utilities and internet", 26820, "utilities"],
    ["2026-10-18", "Transit and fuel", 24315, "transport"],
    ["2026-10-21", "Meals out", 25270, "dining"],
    ["2026-10-24", "School and lessons", 32600, "kids"],
    ["2026-10-28", "Cinema and museum", 13150, "fun"]
  ];

  const scheduled = [
    ["2026-11-29", "After-school club", 11500, "kids"],
    ["2026-11-30", "Car insurance", 9600, "transport"],
    ["2026-11-30", "Home gas", 4600, "utilities"],
    ["2026-11-30", "Music lessons", 5400, "kids"],
    ["2026-11-30", "Streaming membership", 1599, "fun"],
    ["2026-11-30", "Neighborhood association", 2400, "housing"],
    ["2026-12-01", "December rent", 182500, "housing"],
    ["2026-12-05", "Fiber internet", 6500, "utilities"],
    ["2026-12-10", "River City Electric", 12000, "utilities"]
  ];

  return {
    transactions: entries.map(([date, name, amount, category], index) => ({ id: "seed-" + index, date, name, amount, category })),
    bills: scheduled.map(([date, name, amount, category], index) => ({ id: "bill-" + index, date, name, amount, category, paid: false })),
    goals: [
      { id: "emergency", name: "Emergency cushion", subtitle: "A reserve for repairs, medical bills, and time between jobs.", amount: 360000, target: 600000, color: "green", symbol: "✦" },
      { id: "trip", name: "Summer road trip", subtitle: "Cabin nights, gas, and a few meals along the way.", amount: 124000, target: 200000, color: "gold", symbol: "≈" },
      { id: "bike", name: "New family bikes", subtitle: "Two bikes, helmets, and a lock for weekend rides.", amount: 45000, target: 120000, color: "rose", symbol: "◎" }
    ]
  };
}
