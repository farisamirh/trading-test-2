// =============================
// Game State
// =============================
let balance = 1000;
let day = 1;
let balanceHistory = [balance];
let mode = localStorage.getItem("mode") || "import";

// To avoid repeating tasks
let usedTasks = [];

// =============================
// Item Prices by Country
// =============================
const prices = {
  cement: { China: 50, Japan: 60, Indonesia: 40, Singapore: 48 },
  steel: { China: 100, Japan: 120, Indonesia: 80, Singapore: 95 },
  timber: { China: 70, Japan: 90, Indonesia: 65, "Middle East": 85 },
  machinery: { China: 200, Japan: 230, "Middle East": 210, Singapore: 190 },
  coal: { Indonesia: 50, China: 60, "Middle East": 70, Singapore: 55 },
  palmOil: { China: 80, Japan: 95, Indonesia: 85, "Middle East": 100 }
};

// =============================
// 12 Daily Tasks
// =============================
const tasks = [
  { text: "Pay workers’ wages.", options: [
      { choice: "Pay full", effect: -200 },
      { choice: "Pay half", effect: -100 },
      { choice: "Delay payment", effect: 0 }
  ]},
  { text: "Repair broken machine.", options: [
      { choice: "Repair immediately", effect: -150 },
      { choice: "Repair later", effect: -50 },
      { choice: "Buy new machine", effect: -300 }
  ]},
  { text: "Unexpected electricity bill increase.", options: [
      { choice: "Pay in full", effect: -100 },
      { choice: "Negotiate with supplier", effect: -50 },
      { choice: "Delay payment", effect: 0 }
  ]},
  { text: "Local market requests more supply.", options: [
      { choice: "Sell extra goods", effect: +150 },
      { choice: "Store for later", effect: 0 },
      { choice: "Reject request", effect: 0 }
  ]},
  { text: "Government offers subsidy for exports.", options: [
      { choice: "Accept subsidy", effect: +200 },
      { choice: "Accept partial", effect: +100 },
      { choice: "Decline", effect: 0 }
  ]},
  { text: "Heavy rain slows production.", options: [
      { choice: "Rent backup equipment", effect: -120 },
      { choice: "Work overtime", effect: -80 },
      { choice: "Do nothing", effect: -50 }
  ]},
  { text: "Indonesia offers to sell coal to Malaysia.", options: [
      { choice: "Import large shipment", effect: -250 },
      { choice: "Import small shipment", effect: -100 },
      { choice: "Reject", effect: 0 }
  ]},
  { text: "China requests palm oil from Malaysia.", options: [
      { choice: "Export full shipment", effect: +300 },
      { choice: "Export half shipment", effect: +150 },
      { choice: "Reject", effect: 0 }
  ]},
  { text: "Japan offers advanced machinery to Malaysia.", options: [
      { choice: "Buy machinery", effect: -200 },
      { choice: "Lease temporarily", effect: -100 },
      { choice: "Reject", effect: 0 }
  ]},
  { text: "Middle East buyers want Malaysian timber.", options: [
      { choice: "Export big contract", effect: +250 },
      { choice: "Export small batch", effect: +100 },
      { choice: "Reject", effect: 0 }
  ]},
  { text: "Singapore proposes to buy cement.", options: [
      { choice: "Export large shipment", effect: +200 },
      { choice: "Export small shipment", effect: +100 },
      { choice: "Reject", effect: 0 }
  ]},
  { text: "Global fuel prices rise unexpectedly.", options: [
      { choice: "Buy more fuel now", effect: -150 },
      { choice: "Buy later", effect: -50 },
      { choice: "Reduce fuel usage", effect: 0 }
  ]}
];

// =============================
// DOM References
// =============================
const balanceEl = document.getElementById("balance");
const dayEl = document.getElementById("day");
const itemSelect = document.getElementById("itemSelect");
const countryTableContainer = document.getElementById("countryTableContainer");
const countryTable = document.getElementById("countryTable");
const quantitySection = document.getElementById("quantitySection");
const quantityInput = document.getElementById("quantityInput");
const totalValueEl = document.getElementById("totalValue");
const taskSection = document.getElementById("task-section");
const taskText = document.getElementById("taskText");
const taskOptions = document.getElementById("taskOptions");
const popup = document.getElementById("popup");
const popupText = document.getElementById("popupText");

// =============================
// Chart Setup
// =============================
const ctx = document.getElementById("balanceChart").getContext("2d");
let balanceChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: ["Day 1"],
    datasets: [{
      label: "Balance",
      data: [balance],
      borderWidth: 2
    }]
  }
});

// =============================
// Trade Flow
// =============================
let selectedItem = null;
let selectedCountry = null;
let selectedPrice = 0;

itemSelect.addEventListener("change", () => {
  selectedItem = itemSelect.value;
  if (selectedItem) {
    showCountryTable(selectedItem);
  } else {
    countryTableContainer.style.display = "none";
    quantitySection.style.display = "none";
  }
});

function showCountryTable(item) {
  countryTable.innerHTML = `
    <tr><th>Country</th><th>Price per Unit</th><th>Action</th></tr>
  `;
  for (let country in prices[item]) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${country}</td>
      <td>${prices[item][country]}</td>
      <td><button onclick="chooseCountry('${country}', ${prices[item][country]})">Select</button></td>
    `;
    countryTable.appendChild(row);
  }
  countryTableContainer.style.display = "block";
}

function chooseCountry(country, price) {
  selectedCountry = country;
  selectedPrice = price;
  quantitySection.style.display = "block";
}

quantityInput.addEventListener("input", () => {
  let qty = parseInt(quantityInput.value) || 0;
  totalValueEl.textContent = qty * selectedPrice;
});

function confirmTrade() {
  let qty = parseInt(quantityInput.value) || 0;
  let tradeValue = qty * selectedPrice;

  if (mode === "import") {
    balance -= tradeValue;
  } else {
    balance += tradeValue;
  }

  balanceEl.textContent = balance;
  nextTask();
}

// =============================
// Daily Task Flow
// =============================
function nextTask() {
  document.getElementById("trade-section").style.display = "none";
  taskSection.style.display = "block";

  // Pick a new task
  let availableTasks = tasks.filter((_, i) => !usedTasks.includes(i));
  let randomIndex = Math.floor(Math.random() * availableTasks.length);
  let taskIndex = tasks.indexOf(availableTasks[randomIndex]);
  usedTasks.push(taskIndex);

  let task = tasks[taskIndex];
  taskText.textContent = task.text;
  taskOptions.innerHTML = "";

  task.options.forEach(opt => {
    let btn = document.createElement("button");
    btn.textContent = opt.choice;
    btn.onclick = () => {
      balance += opt.effect;
      balanceEl.textContent = balance;
      showPopup(`Result: Your balance changed by RM ${opt.effect}.`);
    };
    taskOptions.appendChild(btn);
  });
}

function showPopup(message) {
  popupText.textContent = message;
  popup.style.display = "flex";
}

function closePopup() {
  popup.style.display = "none";

  // Update graph
  day++;
  dayEl.textContent = day;
  balanceHistory.push(balance);
  balanceChart.data.labels.push("Day " + day);
  balanceChart.data.datasets[0].data.push(balance);
  balanceChart.update();

  if (day > 7) {
    endGame();
  } else {
    resetDay();
  }
}

function resetDay() {
  document.getElementById("trade-section").style.display = "block";
  taskSection.style.display = "none";
  itemSelect.value = "";
  countryTableContainer.style.display = "none";
  quantitySection.style.display = "none";
  quantityInput.value = "";
  totalValueEl.textContent = 0;
}

function endGame() {
  localStorage.setItem("balanceHistory", JSON.stringify(balanceHistory));
  window.location.href = "results.html";
}
