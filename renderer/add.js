const now = new Date();
const month = String(now.getMonth() + 1).padStart(2, "0");
const day = String(now.getDate()).padStart(2, "0");
const todayString = now.getFullYear() + "-" + month + "-" + day;
document.getElementById("date").value = todayString;
document
  .getElementById("save-button")
  .addEventListener("click", async function () {
    
    const title = document.getElementById("title").value.trim();
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;
    const paymentMethod = document.getElementById("paymentMethod").value;

    const errorMessage = document.getElementById("error-message");

    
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
    
    if (title.length < 3) {
      errorMessage.textContent = "Title must be at least 3 characters.";
      return;
    }

    if (Number(amount) > 1000000) {
      errorMessage.textContent = "Amount is too large.";
      return;
    }

    if (date > todayString) {
      errorMessage.textContent = "Date cannot be in the future.";
      return;
    }

    
    const expense = {
      title: title,
      amount: Number(amount),
      category: category,
      date: date,
      paymentMethod: paymentMethod,
    };

   
    await window.api.addExpense(expense);
    window.close();
  });


document.getElementById("cancel-button").addEventListener("click", function () {
  window.close();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    document.getElementById("save-button").click();
  }
});
