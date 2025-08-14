document.addEventListener("DOMContentLoaded", () => {
  const user = localStorage.getItem("zetaUser");
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  // Sidebar username and highlight
  const userDisplay = document.getElementById("username");
  const displayName = document.getElementById("display-name");
  if (userDisplay) userDisplay.textContent = user;
  if (displayName) displayName.textContent = user;

  const currentPage = window.location.pathname.split("/").pop();
  document.querySelectorAll(".menu a").forEach(link => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Elements
  const balanceDisplay = document.getElementById("current-balance");
  const ctx = document.getElementById('walletPieChart').getContext('2d');
  const categorySelect = document.getElementById('category-select');
  const expenseInput = document.getElementById('expense-amount');
  const addBtn = document.getElementById('add-expense-btn');
  const message = document.getElementById('expense-message');

  // Load from localStorage
  let summary = JSON.parse(localStorage.getItem(`zetaSummary-${user}`)) || {
    income: 0,
    expense: 0,
    balance: 0
  };

  // Add categories if missing
  if (!summary.categories) {
    summary.categories = {
      Food: 0,
      Transport: 0,
      Entertainment: 0,
      Bills: 0,
      Others: 0
    };
  }

  if (!summary.expensesUsed) {
    summary.expensesUsed = summary.expense;
  }

  // Sync with transactions
  let allUsers = JSON.parse(localStorage.getItem("zetaTransactions") || "{}");
  let transactions = allUsers[user] || [];

  // Update balance
  function updateBalanceDisplay() {
    summary.balance = summary.income - summary.expensesUsed;
    balanceDisplay.textContent = `₹${summary.balance.toLocaleString()}`;
  }

  // Pie Chart setup
  let pieChart;
  function drawPieChart() {
    const labels = [...Object.keys(summary.categories), "Remaining"];
    const values = [...Object.values(summary.categories), summary.balance];

    const colors = [
      "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", "#CCCCCC"
    ];

    if (pieChart) {
      pieChart.data.labels = labels;
      pieChart.data.datasets[0].data = values;
      pieChart.update();
    } else {
      pieChart = new Chart(ctx, {
        type: "pie",
        data: {
          labels: labels,
          datasets: [{
            data: values,
            backgroundColor: colors
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: "bottom" },
            title: {
              display: true,
              text: "Income Usage by Category"
            }
          }
        }
      });
    }
  }

  // Save everything
  function saveAll() {
    localStorage.setItem(`zetaSummary-${user}`, JSON.stringify(summary));
    allUsers[user] = transactions;
    localStorage.setItem("zetaTransactions", JSON.stringify(allUsers));
  }

  // Handle Add Expense
  addBtn.addEventListener("click", () => {
    const category = categorySelect.value;
    const amount = parseFloat(expenseInput.value);

    if (!amount || amount <= 0) {
      message.textContent = "Please enter a valid amount.";
      message.style.color = "red";
      return;
    }

    if (amount > summary.balance) {
      message.textContent = "Insufficient balance!";
      message.style.color = "red";
      return;
    }

    // Update everything
    summary.categories[category] += amount;
    summary.expensesUsed += amount;
    summary.expense += amount;
    summary.balance = summary.income - summary.expensesUsed;

    // Push transaction
    transactions.push({
      date: new Date().toISOString().split("T")[0],
      description: `${category} expense`,
      amount: amount,
      category: category
    });

    // Save and update
    saveAll();
    updateBalanceDisplay();
    drawPieChart();

    expenseInput.value = "";
    message.textContent = `Added ₹${amount} to ${category}`;
    message.style.color = "green";
    setTimeout(() => (message.textContent = ""), 2500);
  });

  updateBalanceDisplay();
  drawPieChart();

  // Logout function
  window.logout = function () {
    localStorage.removeItem("zetaUser");
    window.location.href = "login.html";
  };
});
