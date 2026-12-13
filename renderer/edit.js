// Fill the form with the existing values of the expense
async function loadExpense() {
  // 1. Read the id from the URL (edit.html?id=123)
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  // 2. Ask the main process for that expense
  const expense = await window.api.getExpenseById(id);

  if (expense === null) {
    document.getElementById("error-message").textContent = "Expense not found.";
    return;
  }

  // 3. Put the values into the form fields
  document.getElementById("id").value = expense.id;
  document.getElementById("title").value = expense.title;
  document.getElementById("amount").value = expense.amount;
  document.getElementById("category").value = expense.category;
  document.getElementById("date").value = expense.date;
  document.getElementById("paymentMethod").value = expense.paymentMethod;
}

loadExpense();

// When Update is clicked
document
  .getElementById("update-button")
  .addEventListener("click", async function () {
    // 1. Read values from the form
    const id = document.getElementById("id").value;
    const title = document.getElementById("title").value.trim();
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const paymentMethod = document.getElementById("paymentMethod").value;

    const errorMessage = document.getElementById("error-message");

    // 2. Validate (same rules as Add)
    if (
      title === "" ||
      amount === "" ||
      category === "" ||
      date === "" ||
      paymentMethod === ""
    ) {
      errorMessage.textContent = "Please fill in all fields.";
      return;
    }

    if (Number(amount) <= 0) {
      errorMessage.textContent = "Amount must be a positive number.";
      return;
    }

    // 3. Build the updated expense object (it keeps the same id)
    const expense = {
      id: Number(id),
      title: title,
      amount: Number(amount),
      category: category,
      date: date,
      paymentMethod: paymentMethod,
    };

    // 4. Send it to the main process, then close this window
    await window.api.updateExpense(expense);
    window.close();
  });

// When Cancel is clicked, just close the window
document.getElementById("cancel-button").addEventListener("click", function () {
  window.close();
});
