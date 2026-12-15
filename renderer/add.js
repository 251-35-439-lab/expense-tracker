
const now = new Date();
const month = String(now.getMonth() + 1).padStart(2, "0");
const day = String(now.getDate()).padStart(2, "0");
const todayString = now.getFullYear() + "-" + month + "-" + day;

document.getElementById("date").value = todayString;

const saveButton = document.getElementById("save-button");
const errorMessage = document.getElementById("error-message");

saveButton.addEventListener("click", async function () {
  // Prevent multiple submissions
  if (saveButton.disabled) {
    return;
  }

  const title = document.getElementById("title").value.trim();
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const paymentMethod = document.getElementById("paymentMethod").value;

  errorMessage.textContent = "";

  // Check empty fields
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

  // Validate amount
  const amountNumber = Number(amount);

  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    errorMessage.textContent = "Amount must be a positive number.";
    return;
  }

  if (title.length < 3) {
    errorMessage.textContent = "Title must be at least 3 characters.";
    return;
  }

  if (amountNumber > 1000000) {
    errorMessage.textContent = "Amount is too large.";
    return;
  }

  if (date > todayString) {
    errorMessage.textContent = "Date cannot be in the future.";
    return;
  }

  // Create expense object
  const expense = {
    title: title,
    amount: amountNumber,
    category: category,
    date: date,
    paymentMethod: paymentMethod,
  };

  // Prevent duplicate submission
  saveButton.disabled = true;
  saveButton.textContent = "Saving...";

  try {
    await window.api.addExpense(expense);
    window.close();
  } catch (error) {
    errorMessage.textContent =
      "Failed to save expense. Please try again.";

    saveButton.disabled = false;
    saveButton.textContent = "Save";
    console.error("Error saving expense:", error);
  }
});

// Cancel button
document.getElementById("cancel-button").addEventListener("click", function () {
  window.close();
});

// Press Enter to save
document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    saveButton.click();
  }
});
