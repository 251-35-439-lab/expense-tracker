// Import the parts of Electron we need
const { app, BrowserWindow, ipcMain, dialog, Menu } = require("electron");
const path = require("path");
const fs = require("fs"); //Node's file system module

//path of the JSON file where expenses are stored
const dataFolder = path.join(__dirname, "data");
const dataFile = path.join(dataFolder, "expenses.json");
let mainWindow; // the dashboard window
let addWindow; // the add-expense window
let detailsWindow; // the expense-details window
let editWindow; // the edit-expense window

// ---------- DATA FUNCTIONS ----------
// Read all expenses from the JSON file and return them as an array
function readExpenses() {
  // If the data folder doesn't exist yet, create it
  if (!fs.existsSync(dataFolder)) {
    fs.mkdirSync(dataFolder);
  }
  // If the file doesn't exist yet, create it with an empty array
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, "[]");
  }
  // Read the file text and convert it into a JavaScript array
  const text = fs.readFileSync(dataFile, "utf-8");
  return JSON.parse(text);
}

// Save an array of expenses into the JSON file
function saveExpenses(expenses) {
  // Convert the array into text and write it to the file
  fs.writeFileSync(dataFile, JSON.stringify(expenses, null, 2));
}

// Add up the amount of every expense and return the total
function calculateTotal() {
  const expenses = readExpenses();
  let total = 0;
  for (let i = 0; i < expenses.length; i++) {
    total = total + expenses[i].amount;
  }
  return total;
}
// ----------------------------------------------- //

// ---------- IPC HANDLERS ----------
// The main process listens for messages from the renderer and replies

// Renderer asks: "give me all expenses"
ipcMain.handle("get-expenses", () => {
  return readExpenses();
});

// Renderer asks: "give me the total"
ipcMain.handle("get-total", () => {
  return calculateTotal();
});

// Renderer asks: "open the add window"
ipcMain.handle("open-add-window", () => {
  openAddWindow();
});

// Renderer sends a new expense to be saved
ipcMain.handle("add-expense", (event, newExpense) => {
  const expenses = readExpenses();

  newExpense.id = Date.now(); // generate the ID
  newExpense.amount = Number(newExpense.amount); // make sure amount is a number

  expenses.push(newExpense); // add to the array
  saveExpenses(expenses); // save to the file

  // Tell the dashboard to refresh
  mainWindow.webContents.send("expenses-updated");
  return true;
});
// Renderer asks: "give me one expense by its ID"
ipcMain.handle("get-expense-by-id", (event, id) => {
  const expenses = readExpenses();
  for (let i = 0; i < expenses.length; i++) {
    if (expenses[i].id === Number(id)) {
      return expenses[i]; // found it
    }
  }
  return null; // not found
});

// Renderer asks: "open the details window for this expense"
ipcMain.handle("open-details-window", (event, id) => {
  openDetailsWindow(id);
});

// Renderer asks: "open the edit window for this expense"
ipcMain.handle("open-edit-window", (event, id) => {
  openEditWindow(id);
});

// Renderer sends an updated expense to be saved
ipcMain.handle("update-expense", (event, updatedExpense) => {
  const expenses = readExpenses();

  // Find the expense with the same id and replace it
  for (let i = 0; i < expenses.length; i++) {
    if (expenses[i].id === Number(updatedExpense.id)) {
      updatedExpense.id = Number(updatedExpense.id); // keep id as a number
      updatedExpense.amount = Number(updatedExpense.amount); // make sure amount is a number
      expenses[i] = updatedExpense; // replace the old record
      break; // stop looping, we found it
    }
  }

  saveExpenses(expenses); // save to the file

  // Tell the dashboard to refresh
  mainWindow.webContents.send("expenses-updated");
  return true;
});

// Renderer asks: "delete this expense" (we ask for confirmation first)
ipcMain.handle("delete-expense", async (event, id) => {
  // 1. Show a confirmation dialog and wait for the user's answer
  const result = await dialog.showMessageBox(mainWindow, {
    type: "question",
    buttons: ["Yes, Delete", "Cancel"], // button 0 = Yes, button 1 = Cancel
    defaultId: 1, // Cancel is selected by default (safer)
    cancelId: 1,
    title: "Confirm Delete",
    message: "Are you sure you want to delete this expense?",
  });

  // 2. If the user did not click "Yes, Delete", stop here
  if (result.response !== 0) {
    return false;
  }

  // 3. Build a new array that contains every expense EXCEPT the deleted one
  const expenses = readExpenses();
  const remainingExpenses = [];
  for (let i = 0; i < expenses.length; i++) {
    if (expenses[i].id !== Number(id)) {
      remainingExpenses.push(expenses[i]);
    }
  }

  // 4. Save the new array to the file
  saveExpenses(remainingExpenses);

  // 5. Tell the dashboard to refresh (it will also recalculate the total)
  mainWindow.webContents.send("expenses-updated");
  return true;
});
// ---------------------------------------- //

// ---------- WINDOW FUNCTIONS ----------
// Function that creates the main dashboard window
function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false, // renderer cannot use Node.js directly (security)
      contextIsolation: true, // renderer is isolated from Electron internals (security)
    },
  });

  // Load the HTML file into the window
  mainWindow.loadFile(path.join(__dirname, "renderer", "dashboard.html"));
}

// Open the Add Expense window (child of the main window)
function openAddWindow() {
  // If it is already open, just bring it to the front
  if (addWindow) {
    addWindow.focus();
    return;
  }

  addWindow = new BrowserWindow({
    width: 450,
    height: 550,
    parent: mainWindow, // makes it a child of the dashboard
    modal: true, // blocks the dashboard until this window is closed
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  addWindow.loadFile(path.join(__dirname, "renderer", "add.html"));

  // When it closes, forget it so we can open a new one later
  addWindow.on("closed", () => {
    addWindow = null;
  });
}
// Open the Expense Details window (child of the main window)
function openDetailsWindow(id) {
  // If one is already open, close it so we can open the new one
  if (detailsWindow) {
    detailsWindow.close();
  }

  detailsWindow = new BrowserWindow({
    width: 450,
    height: 450,
    parent: mainWindow,
    modal: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load details.html and pass the expense id in the URL (details.html?id=123)
  detailsWindow.loadFile(path.join(__dirname, "renderer", "details.html"), {
    query: { id: id },
  });

  // When it closes, forget it
  detailsWindow.on("closed", () => {
    detailsWindow = null;
  });
}

// Open the Edit Expense window (child of the main window)
function openEditWindow(id) {
  // If one is already open, close it so we can open the new one
  if (editWindow) {
    editWindow.close();
  }

  editWindow = new BrowserWindow({
    width: 450,
    height: 550,
    parent: mainWindow,
    modal: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load edit.html and pass the expense id in the URL (edit.html?id=123)
  editWindow.loadFile(path.join(__dirname, "renderer", "edit.html"), {
    query: { id: id },
  });

  // When it closes, forget it
  editWindow.on("closed", () => {
    editWindow = null;
  });
}

// ----------------------------------------------- //

// ---------- APPLICATION MENU ----------
// Build the menu bar shown at the top of the screen
function createMenu() {
  // The menu is described as an array (a "template")
  const template = [
    {
      label: "Expense Tracker", // on a Mac, the first menu is always the app menu
      submenu: [
        { role: "quit" }, // built-in action: quit the app
      ],
    },
    {
      label: "Expenses",
      submenu: [
        {
          label: "Add Expense",
          accelerator: "CmdOrCtrl+N", // keyboard shortcut (Cmd+N on Mac, Ctrl+N on Windows)
          click: function () {
            openAddWindow(); // same function used by the Add Expense button
          },
        },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" }, // built-in action: reload the window
        { role: "toggleDevTools" }, // built-in action: open/close DevTools
      ],
    },
  ];

  // Turn the template into a real menu and set it as the application menu
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}
// ----------------------------------------------- //

// When Electron is ready, create the window and the menu
app.whenReady().then(function () {
  createMainWindow();
  createMenu();
});

// Quit the app when all windows are closed (except on Mac, where apps usually stay open)
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
