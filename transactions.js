
// --- LOGIN CHECK ---
const user = localStorage.getItem("zetaUser");
if (!user) window.location.href = "login.html";

// --- SIDEBAR SYNC ---
const userDisplay = document.getElementById("username");
if (userDisplay) userDisplay.textContent = user;

const currentPage = window.location.pathname.split("/").pop();
document.querySelectorAll(".menu a").forEach(link => {
  if (link.getAttribute("href") === currentPage) {
    link.classList.add("active");
  } else {
    link.classList.remove("active");
  }
});

function logout() {
  localStorage.removeItem("zetaUser");
  window.location.href = "login.html";
}

// --- DATA INIT ---
let allUsers = JSON.parse(localStorage.getItem("zetaTransactions") || "{}");
if (!allUsers[user]) allUsers[user] = [];
let transactions = allUsers[user];

// --- RENDER TRANSACTIONS TABLE ---
function loadTransactions(data) {
  const tbody = document.getElementById("transaction-list");
  tbody.innerHTML = "";

  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No transactions found.</td></tr>`;
    return;
  }

  data.forEach((t, index) => {
    tbody.innerHTML += `
      <tr>
        <td>${t.date}</td>
        <td>${t.description}</td>
        <td>${t.category}</td>
        <td>₹${t.amount.toLocaleString()}</td>
        <td><button onclick="deleteTransaction(${index})">Delete</button></td>
      </tr>
    `;
  });

  updateDashboardSummary();
}

// --- FILTERS ---
function applyFilters() {
  const category = document.getElementById("filter-category").value;
  const date = document.getElementById("filter-date").value;

  let filtered = [...transactions];
  if (category) filtered = filtered.filter(t => t.category === category);
  if (date) filtered = filtered.filter(t => t.date === date);

  loadTransactions(filtered);
}

// --- DELETE FUNCTION ---
function deleteTransaction(index) {
  transactions.splice(index, 1);
  saveData();
  applyFilters();
}

// --- ADD TRANSACTION FORM ---
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("transaction-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const newTx = {
      date: document.getElementById("t-date").value,
      description: document.getElementById("t-desc").value,
      category: document.getElementById("t-category").value,
      amount: Number(document.getElementById("t-amount").value)
    };

    if (!newTx.date || !newTx.description || !newTx.category || !newTx.amount) {
      alert("Please fill out all fields.");
      return;
    }

    transactions.push(newTx);
    saveData();
    form.reset();
    applyFilters();
  });

  applyFilters(); // Load initially
});

// --- SAVE TO STORAGE ---
function saveData() {
  allUsers[user] = transactions;
  localStorage.setItem("zetaTransactions", JSON.stringify(allUsers));
}

// --- DASHBOARD SUMMARY ---
function updateDashboardSummary() {
  const summary = getSummary();
  localStorage.setItem(`zetaSummary-${user}`, JSON.stringify(summary));
}

function getSummary() {
  let income = 0, expense = 0;
  transactions.forEach(tx => {
    if (tx.category === "Income") income += tx.amount;
    else expense += tx.amount;
  });
  return {
    income,
    expense,
    balance: income - expense
  };
}

