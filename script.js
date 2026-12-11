const countEl = document.getElementById("count");
const customStepEl = document.getElementById("customStep");
const stepChips = document.querySelectorAll(".step-chip");
const labelInput = document.getElementById("counterLabel");
const goalInput = document.getElementById("goalInput");
const goalPercentEl = document.getElementById("goalPercent");
const progressFillEl = document.getElementById("progressFill");
const historyListEl = document.getElementById("historyList");
const themeToggleBtn = document.getElementById("themeToggle");

// Load saved state from localStorage
let count = parseInt(localStorage.getItem("tally_count"), 10) || 0;
let history = JSON.parse(localStorage.getItem("tally_history")) || [];
labelInput.value = localStorage.getItem("tally_label") || "Main Counter";
goalInput.value = localStorage.getItem("tally_goal") || "";

if (localStorage.getItem("tally_dark") === "true") {
  document.body.classList.add("dark-mode");
  themeToggleBtn.textContent = "☀️";
}

// Step preset chips
stepChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    stepChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    customStepEl.value = chip.dataset.step;
  });
});

customStepEl.addEventListener("input", () => {
  stepChips.forEach((c) => c.classList.remove("active"));
});

function getStep() {
  const val = parseInt(customStepEl.value, 10);
  return isNaN(val) || val < 1 ? 1 : val;
}

function logAction(actionText) {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  history.unshift({ action: actionText, total: count, time });
  if (history.length > 15) history.pop();
  localStorage.setItem("tally_history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyListEl.innerHTML = `<li class="empty-msg">No actions yet</li>`;
    return;
  }
  historyListEl.innerHTML = history
    .map((item) => `<li><span>${item.action} → <strong>${item.total}</strong></span><span>${item.time}</span></li>`)
    .join("");
}

function clearHistory() {
  history = [];
  localStorage.removeItem("tally_history");
  renderHistory();
}

function updateGoalProgress() {
  const goal = parseInt(goalInput.value, 10);
  localStorage.setItem("tally_goal", goalInput.value);

  if (!goal || goal <= 0) {
    goalPercentEl.textContent = "0%";
    progressFillEl.style.width = "0%";
    return;
  }

  const pct = Math.min(100, Math.max(0, Math.round((count / goal) * 100)));
  goalPercentEl.textContent = `${pct}%`;
  progressFillEl.style.width = `${pct}%`;
}

function updateUI(animate = true) {
  countEl.textContent = count;
  localStorage.setItem("tally_count", count);

  if (count > 0) {
    countEl.style.color = "#28a745";
  } else if (count < 0) {
    countEl.style.color = "#dc3545";
  } else {
    countEl.style.color = "";
  }

  updateGoalProgress();

  if (animate) {
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");
    setTimeout(() => countEl.classList.remove("bump"), 150);
  }
}

function increase() {
  const step = getStep();
  count += step;
  updateUI();
  logAction(`+${step}`);
}

function decrease() {
  const step = getStep();
  count -= step;
  updateUI();
  logAction(`-${step}`);
}

function reset() {
  count = 0;
  updateUI();
  logAction("Reset");
}

// Save label & goal on edit
labelInput.addEventListener("input", () => {
  localStorage.setItem("tally_label", labelInput.value);
});
goalInput.addEventListener("input", updateGoalProgress);

// Dark mode toggle
themeToggleBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");
  themeToggleBtn.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("tally_dark", isDark);
});

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
  if (e.key === "ArrowUp" || e.key === "+") increase();
  if (e.key === "ArrowDown" || e.key === "-") decrease();
  if (e.key.toLowerCase() === "r") reset();
});

// Initialize on load
updateUI(false);
renderHistory();
