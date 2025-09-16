// ✅ Const for fixed values
    const currency = "₹";
    const categories = ["Food", "Transport", "Shopping", "Bills", "Salary", "Other"];

    // Populate dropdowns
    const categorySelect = document.getElementById("category");
    const filterCategory = document.getElementById("filterCategory");
    categories.forEach(cat => {
      let opt1 = document.createElement("option");
      opt1.value = cat;
      opt1.textContent = cat;
      categorySelect.appendChild(opt1);

      let opt2 = document.createElement("option");
      opt2.value = cat;
      opt2.textContent = cat;
      filterCategory.appendChild(opt2);
    });

    // ✅ Variables
    let balance = 0;
    let totalIncome = 0;
    let totalExpenses = 0;
    let transactions = []; // Array of objects

    var lastTransactionId = 0; // Legacy var

    // DOM elements
    const amountInput = document.getElementById("amount");
    const typeInput = document.getElementById("type");
    const descriptionInput = document.getElementById("description");
    const alertBox = document.getElementById("alert");
    const transactionsDiv = document.getElementById("transactions");
    const totalIncomeEl = document.getElementById("totalIncome");
    const totalExpensesEl = document.getElementById("totalExpenses");
    const netBalanceEl = document.getElementById("netBalance");
    const filterDate = document.getElementById("filterDate");

    // Chart.js setup
    const ctx = document.getElementById("budgetChart").getContext("2d");
    let budgetChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: [], // months
        datasets: [
          {
            label: "Income",
            backgroundColor: "green",
            data: []
          },
          {
            label: "Expenses",
            backgroundColor: "red",
            data: []
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: "top" }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });

    // Add transaction
    function addTransaction() {
      let amount = Number(amountInput.value);
      let type = typeInput.value;
      let category = categorySelect.value;
      let description = descriptionInput.value || "No description";

      if (amount <= 0 || type === "" || category === "") {
        alertBox.style.display = "block";
        return;
      } else {
        alertBox.style.display = "none";
      }

      let today = new Date();
      let dateStr = today.toISOString().split("T")[0]; // YYYY-MM-DD
      let monthStr = today.toLocaleString("default", { month: "short", year: "numeric" });

      let transaction = {
        id: ++lastTransactionId,
        amount: amount,
        type: type,
        category: category,
        description: description,
        date: dateStr,
        month: monthStr
      };

      transactions.push(transaction);

      if (type === "income") {
        totalIncome += amount;
        balance += amount;
      } else {
        totalExpenses += amount;
        balance -= amount;
      }

      updateUI(transactions);
      updateChart();
      clearForm();
      checkOverspending();
    }

    // Update UI
    function updateUI(list) {
      totalIncomeEl.textContent = currency + totalIncome;
      totalExpensesEl.textContent = currency + totalExpenses;
      netBalanceEl.textContent = currency + balance;

      transactionsDiv.innerHTML = "";
      list.forEach(t => {
        let div = document.createElement("div");
        div.classList.add("transaction");
        div.innerHTML = `
          <span>${t.date} | ${t.category} - ${t.description}</span>
          <span class="${t.type}">${t.type === "income" ? "+" : "-"}${currency}${t.amount}</span>
        `;
        transactionsDiv.appendChild(div);
      });
    }

    // Update chart
    function updateChart() {
      let monthlyData = {};

      transactions.forEach(t => {
        if (!monthlyData[t.month]) {
          monthlyData[t.month] = { income: 0, expense: 0 };
        }
        if (t.type === "income") {
          monthlyData[t.month].income += t.amount;
        } else {
          monthlyData[t.month].expense += t.amount;
        }
      });

      let months = Object.keys(monthlyData);
      let incomeData = months.map(m => monthlyData[m].income);
      let expenseData = months.map(m => monthlyData[m].expense);

      budgetChart.data.labels = months;
      budgetChart.data.datasets[0].data = incomeData;
      budgetChart.data.datasets[1].data = expenseData;
      budgetChart.update();
    }

    // Clear form
    function clearForm() {
      amountInput.value = "";
      typeInput.value = "";
      categorySelect.value = "";
      descriptionInput.value = "";
    }

    // Overspending alert
    function checkOverspending() {
      if (balance < 0) {
        alert("⚠️ Warning: You are overspending!");
      }
    }

    // Apply filters
    function applyFilter() {
      let selectedCategory = filterCategory.value;
      let selectedDate = filterDate.value;

      let filtered = transactions.filter(t => {
        let categoryMatch = selectedCategory ? t.category === selectedCategory : true;
        let dateMatch = selectedDate ? t.date === selectedDate : true;
        return categoryMatch && dateMatch;
      });

      updateUI(filtered);
    }

    // Reset filters
    function resetFilter() {
      filterCategory.value = "";
      filterDate.value = "";
      updateUI(transactions);
    }

    // Events
    document.getElementById("addBtn").addEventListener("click", addTransaction);
    document.getElementById("applyFilter").addEventListener("click", applyFilter);
    document.getElementById("resetFilter").addEventListener("click", resetFilter);

    // Example Null/Undefined
    let selectedTransaction = null;
    let futureFeature; // undefined
