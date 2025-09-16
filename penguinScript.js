function showTip() {
  const tips = [
    "Exporting palm oil to China is usually profitable!",
    "Imports cost money now but may boost efficiency later.",
    "Check country prices—sometimes neighbors pay more!",
    "Don’t forget: daily tasks can change your balance a lot!"
  ];
  alert("🐧 Tip: " + tips[Math.floor(Math.random() * tips.length)]);
}
