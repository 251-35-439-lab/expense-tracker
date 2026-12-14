
async function loadDashboard() {
    const filter = document.getElementById("filter").value;
  let expenses = await window.api.getExpenses();
  if (filter !== "") {
    expenses = expenses.filter(function (e) {
      return e.category === filter;
    });
  }
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    total = total + expenses[i].amount;
  }

  const tableBody = document.getElementById("expense-table-body");
  tableBody.innerHTML = "";

  
  for (let i = 0; i < expenses.length; i++) {
    const expense = expenses[i];
    const row = tableBody.insertRow();
    row.insertCell().textContent = expense.title;
    row.insertCell().textContent = expense.amount;
    row.insertCell().textContent = expense.category;
    row.insertCell().textContent = expense.date;
    row.insertCell().textContent = expense.paymentMethod;

    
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

    
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-button";
    deleteButton.addEventListener("click", function () {
      window.api.deleteExpense(expense.id);
    });

    actionsCell.appendChild(detailsButton);
    actionsCell.appendChild(editButton);
    actionsCell.appendChild(deleteButton); 
  }
  
  const emptyMessage = document.getElementById("empty-message");
  if (expenses.length === 0) {
    emptyMessage.textContent = "No expenses recorded yet.";
  } else {
    emptyMessage.textContent = "";
  }

 
  document.getElementById("total").textContent = total;
}

loadDashboard(); 


document.getElementById("add-button").addEventListener("click", function () {
  window.api.openAddWindow();
});


window.api.onExpensesUpdated(function () {
  loadDashboard();
});
document.getElementById("filter").addEventListener("change", loadDashboard);
