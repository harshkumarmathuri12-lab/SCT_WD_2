const timerDisplay = document.getElementById("timer-display");
const statusPill = document.getElementById("status-pill");
const startButton = document.getElementById("start-btn");
const pauseButton = document.getElementById("pause-btn");
const resetButton = document.getElementById("reset-btn");
const lapButton = document.getElementById("lap-btn");
const lapsList = document.getElementById("laps-list");
const lapCount = document.getElementById("lap-count");
const emptyState = document.getElementById("empty-state");

let startTime = 0;
let elapsedTime = 0;
let animationFrameId = null;
let isRunning = false;
let laps = [];

function formatTime(milliseconds) {
  const hours = Math.floor(milliseconds / 3_600_000);
  const minutes = Math.floor((milliseconds % 3_600_000) / 60_000);
  const seconds = Math.floor((milliseconds % 60_000) / 1_000);
  const ms = Math.floor(milliseconds % 1_000);

  return {
    main: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    milliseconds: String(ms).padStart(3, "0"),
  };
}

function renderTime(milliseconds) {
  const time = formatTime(milliseconds);
  timerDisplay.innerHTML = `${time.main}<span>.${time.milliseconds}</span>`;
}

function updateControls() {
  startButton.disabled = isRunning;
  pauseButton.disabled = !isRunning;
  lapButton.disabled = !isRunning;
  resetButton.disabled = elapsedTime === 0 && laps.length === 0 && !isRunning;

  statusPill.textContent = isRunning ? "Running" : elapsedTime > 0 ? "Paused" : "Ready";
  statusPill.classList.toggle("is-running", isRunning);
  timerDisplay.classList.toggle("is-ticking", isRunning);
}

function tick(timestamp) {
  elapsedTime = timestamp - startTime;
  renderTime(elapsedTime);
  animationFrameId = requestAnimationFrame(tick);
}

function startTimer() {
  if (isRunning) {
    return;
  }

  startTime = performance.now() - elapsedTime;
  isRunning = true;
  updateControls();
  animationFrameId = requestAnimationFrame(tick);
}

function pauseTimer() {
  if (!isRunning) {
    return;
  }

  isRunning = false;
  cancelAnimationFrame(animationFrameId);
  updateControls();
}

function resetTimer() {
  isRunning = false;
  cancelAnimationFrame(animationFrameId);
  elapsedTime = 0;
  laps = [];
  renderTime(elapsedTime);
  renderLaps();
  updateControls();
}

function addLap() {
  if (!isRunning) {
    return;
  }

  const previousLapTime = laps.length > 0 ? laps[0].time : 0;
  const lap = {
    number: laps.length + 1,
    time: elapsedTime,
    split: elapsedTime - previousLapTime,
  };

  laps.unshift(lap);
  renderLaps();
  updateControls();
}

function renderLaps() {
  lapCount.textContent = `${laps.length} ${laps.length === 1 ? "lap" : "laps"}`;

  if (laps.length === 0) {
    lapsList.replaceChildren(emptyState);
    return;
  }

  const fragment = document.createDocumentFragment();

  laps.forEach((lap) => {
    const item = document.createElement("li");
    const lapTime = formatTime(lap.time);
    const splitTime = formatTime(lap.split);

    item.className = "lap-item";
    item.innerHTML = `
      <span class="lap-number" aria-hidden="true">${lap.number}</span>
      <span class="lap-meta">
        <span class="lap-label">Lap ${lap.number}</span>
        <span class="lap-time">${lapTime.main}.${lapTime.milliseconds}</span>
      </span>
      <span class="lap-split" aria-label="Split time">+${splitTime.main}.${splitTime.milliseconds}</span>
    `;
    fragment.appendChild(item);
  });

  lapsList.replaceChildren(fragment);
}

function handleKeyboardShortcuts(event) {
  const tagName = event.target.tagName.toLowerCase();

  if (tagName === "input" || tagName === "textarea" || event.target.isContentEditable) {
    return;
  }

  const key = event.key.toLowerCase();

  if (event.code === "Space") {
    event.preventDefault();
    isRunning ? pauseTimer() : startTimer();
  }

  if (key === "l") {
    addLap();
  }

  if (key === "r") {
    resetTimer();
  }
}

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", pauseTimer);
resetButton.addEventListener("click", resetTimer);
lapButton.addEventListener("click", addLap);
document.addEventListener("keydown", handleKeyboardShortcuts);

renderTime(elapsedTime);
updateControls();
