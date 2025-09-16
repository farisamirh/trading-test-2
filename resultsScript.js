document.addEventListener("DOMContentLoaded", () => {
  const balanceHistory = JSON.parse(localStorage.getItem("balanceHistory")) || [];
  const finalBalance = balanceHistory[balanceHistory.length - 1] || 0;

  document.getElementById("finalBalance").textContent = finalBalance;

  new Chart(document.getElementById("finalChart"), {
    type: "line",
    data: {
      labels: balanceHistory.map((_, i) => "Day " + (i + 1)),
      datasets: [{
        label: "Balance Over 7 Days",
        data: balanceHistory,
        borderWidth: 2
      }]
    }
  });

  const quotes = [
    "Integrity in trade builds trust and prosperity.",
    "Every choice shapes your future. Choose wisely.",
    "Good traders think beyond profit—they think long-term."
  ];
  document.getElementById("penguinQuote").textContent =
    quotes[Math.floor(Math.random() * quotes.length)];
});
