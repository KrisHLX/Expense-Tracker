
  const user = localStorage.getItem("zetaUser");
  if (!user) window.location.href = "login.html";

  // Display username
  const userDisplay = document.getElementById("username");
  if (userDisplay) userDisplay.textContent = user;

  // Highlight the current nav link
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

// Fetch user's transactions and summary
const allUsers = JSON.parse(localStorage.getItem("zetaTransactions") || "{}");
if (!allUsers[user]) allUsers[user] = [];

const transactions = allUsers[user];
const currentMonth = new Date().getMonth();
const incomeThisMonth = transactions.some(tx =>
  tx.category === "Income" && new Date(tx.date).getMonth() === currentMonth
);

// If no income for current month, prompt user
if (!incomeThisMonth) {
  const defaultIncome = prompt("Enter your income for this month:");
  const incomeAmount = parseFloat(defaultIncome);

  if (!isNaN(incomeAmount) && incomeAmount > 0) {
    allUsers[user].push({
      description: "Monthly Income",
      amount: incomeAmount,
      category: "Income",
      date: new Date().toISOString().split("T")[0]
    });
    localStorage.setItem("zetaTransactions", JSON.stringify(allUsers));
    alert("Income saved!");
    location.reload(); // reload to show updated info
  }
}


// ✅ Bucket expenses by week of month
const weeklyExpenseData = [0, 0, 0, 0];
transactions.forEach(tx => {
  if (tx.category === "Income") return;
  const day = new Date(tx.date).getDate();
  const week = Math.min(3, Math.floor((day - 1) / 7)); // week 0 to 3
  weeklyExpenseData[week] += tx.amount;
});

// ✅ Update income/expense/balance
let income = 0, expense = 0;
transactions.forEach(tx => {
  if (tx.category === "Income") income += tx.amount;
  else expense += tx.amount;
});
const balance = income - expense;

document.querySelector(".income-card p").textContent = `₹${income}`;
document.querySelector(".expense-card p").textContent = `₹${expense}`;
document.querySelector(".balance-card p").textContent = `₹${balance}`;

// ✅ Save summary for global usage
localStorage.setItem(`zetaSummary-${user}`, JSON.stringify({ income, expense, balance }));

// ✅ Render Chart
const ctx = document.getElementById("spendingChart");
if (ctx) {
  new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      datasets: [{
        label: "Weekly Expenses (₹)",
        data: weeklyExpenseData,
        borderColor: "#0077b6",
        backgroundColor: "rgba(0, 119, 182, 0.1)",
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      }
    }
  });
}

// ✅ Show recent transactions (last 3)
const recentList = document.getElementById("recent-list");
if (recentList) {
  recentList.innerHTML = "";

  const last3 = transactions.slice(-3).reverse();
  if (last3.length === 0) {
    recentList.innerHTML = "<li>No recent transactions yet.</li>";
  } else {
    last3.forEach(tx => {
      const li = document.createElement("li");
      const emoji = tx.category === "Income" ? "💰" : "💸";
      li.textContent = `${emoji} ${tx.description} — ₹${tx.amount}`;
      recentList.appendChild(li);
    });
  }
}
