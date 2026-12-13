// Show the details of one expense
async function loadDetails() {
  // 1. Read the id from the URL (details.html?id=123)
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  // 2. Ask the main process for that expense
  const expense = await window.api.getExpenseById(id);

  // 3. If it was not found, show a message
  if (expense === null) {
    document.getElementById("title").textContent = "Expense not found";
    return;
  }

  // 4. Show every field on the page
  document.getElementById("id").textContent = expense.id;
  document.getElementById("title").textContent = expense.title;
  document.getElementById("amount").textContent = expense.amount;
  document.getElementById("category").textContent = expense.category;
  document.getElementById("date").textContent = expense.date;
  document.getElementById("paymentMethod").textContent = expense.paymentMethod;
}

loadDetails();

// Close button
document.getElementById("close-button").addEventListener("click", function () {
  window.close();
});
