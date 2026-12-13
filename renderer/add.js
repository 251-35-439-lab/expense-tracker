// When Save is clicked
document
  .getElementById("save-button")
  .addEventListener("click", async function () {
    // 1. Read values from the form
    const title = document.getElementById("title").value.trim();
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const paymentMethod = document.getElementById("paymentMethod").value;

    const errorMessage = document.getElementById("error-message");

    // 2. Validate
    if (
      title === "" ||
      amount === "" ||
      category === "" ||
      date === "" ||
      paymentMethod === ""
    ) {
      errorMessage.textContent = "Please fill in all fields.";
      return; // stop here, do not save
    }

    if (Number(amount) <= 0) {
      errorMessage.textContent = "Amount must be a positive number.";
      return;
    }

    // 3. Build the expense object
    const expense = {
      title: title,
      amount: Number(amount),
      category: category,
      date: date,
      paymentMethod: paymentMethod,
    };

    // 4. Send it to the main process, then close this window
    await window.api.addExpense(expense);
    window.close();
  });

// When Cancel is clicked, just close the window
document.getElementById("cancel-button").addEventListener("click", function () {
  window.close();
});
