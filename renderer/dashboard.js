// Get expenses and total from the main process, then show them on the page
async function loadDashboard() {
  const expenses = await window.api.getExpenses();
  const total = await window.api.getTotal();

  const tableBody = document.getElementById("expense-table-body");
  tableBody.innerHTML = ""; // clear old rows

  // Create one table row for each expense
  for (let i = 0; i < expenses.length; i++) {
    const expense = expenses[i];
    const row = tableBody.insertRow();
    row.insertCell().textContent = expense.title;
    row.insertCell().textContent = expense.amount;
    row.insertCell().textContent = expense.category;
    row.insertCell().textContent = expense.date;
    row.insertCell().textContent = expense.paymentMethod;

    // An Actions cell with Details, Edit and Delete buttons
    const actionsCell = row.insertCell();

    const detailsButton = document.createElement("button");
    detailsButton.textContent = "Details";
    detailsButton.addEventListener("click", function () {
      window.api.openDetailsWindow(expense.id);
    });

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      window.api.openEditWindow(expense.id);
    });

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.addEventListener("click", function () {
      window.api.deleteExpense(expense.id);
    });

    actionsCell.appendChild(detailsButton);
    actionsCell.appendChild(editButton);
    actionsCell.appendChild(deleteButton); // NEW
  } // end of the for loop

  // Show a message if there are no expenses
  const emptyMessage = document.getElementById("empty-message");
  if (expenses.length === 0) {
    emptyMessage.textContent = "No expenses recorded yet.";
  } else {
    emptyMessage.textContent = "";
  }

  // Show the total
  document.getElementById("total").textContent = total;
}

loadDashboard(); // Run it when the page opens

// When "Add Expense" is clicked, ask the main process to open the add window
document.getElementById("add-button").addEventListener("click", function () {
  window.api.openAddWindow();
});

// When main says the data changed, reload the list and total
window.api.onExpensesUpdated(function () {
  loadDashboard();
});
