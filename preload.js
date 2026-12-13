// contextBridge lets us safely share things with the renderer
// ipcRenderer lets us send messages to the main process
const { contextBridge, ipcRenderer } = require("electron");

// Expose an object called "api" to the renderer (available as window.api)
// We only expose specific functions, NOT ipcRenderer itself (security rule)
contextBridge.exposeInMainWorld("api", {
  getExpenses: () => ipcRenderer.invoke("get-expenses"),
  getTotal: () => ipcRenderer.invoke("get-total"),
  openAddWindow: () => ipcRenderer.invoke("open-add-window"),
  addExpense: (expense) => ipcRenderer.invoke("add-expense", expense),
  openDetailsWindow: (id) => ipcRenderer.invoke("open-details-window", id),
  getExpenseById: (id) => ipcRenderer.invoke("get-expense-by-id", id),
  openEditWindow: (id) => ipcRenderer.invoke("open-edit-window", id),
  updateExpense: (expense) => ipcRenderer.invoke("update-expense", expense),


  deleteExpense: (id) => ipcRenderer.invoke("delete-expense", id),

  onExpensesUpdated: (callback) => {
    ipcRenderer.on("expenses-updated", () => callback());
  },
});
