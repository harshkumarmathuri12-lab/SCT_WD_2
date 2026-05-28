const STORAGE_KEYS = {
  bestLap: "chronoflow.bestLap",
  theme: "chronoflow.theme",
  sound: "chronoflow.sound",
};

const CIRCLE_RADIUS = 116;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;
const RING_DURATION = 60_000;

const body = document.body;
const timer = document.getElementById("timer");
const statusText = document.getElementById("status-text");
const progressValue = document.getElementById("progress-value");
const startButton = document.getElementById("start-button");
const pauseButton = document.getElementById("pause-button");
const resetButton = document.getElementById("reset-button");
const lapButton = document.getElementById("lap-button");
const lapsList = document.getElementById("laps-list");
const emptyLaps = document.getElementById("empty-laps");
const lapCounter = document.getElementById("lap-counter");
const bestLapLabel = document.getElementById("best-lap");
const soundToggle = document.getElementById("sound-toggle");
const modeToggle = document.getElementById("mode-toggle");
const themeButtons = [...document.querySelectorAll("[data-theme-option]")];

let startTime = 0;
let elapsedTime = 0;
let animationFrameId = null;
let running = false;
let laps = [];
let soundEnabled = readBoolean(STORAGE_KEYS.sound, true);
let bestLap = Number(localStorage.getItem(STORAGE_KEYS.bestLap)) || null;
let audioContext = null;

progressValue.style.strokeDasharray = CIRCLE_CIRCUMFERENCE;
progressValue.style.strokeDashoffset = CIRCLE_CIRCUMFERENCE;

function readBoolean(key, fallback) {
  const stored = localStorage.getItem(key);
  return stored === null ? fallback : stored === "true";
}

function formatTime(milliseconds) {
  const hours = Math.floor(milliseconds / 3_600_000);
  const minutes = Math.floor((milliseconds % 3_600_000) / 60_000);
  const seconds = Math.floor((milliseconds % 60_000) / 1_000);
  const ms = Math.floor(milliseconds % 1_000);

  return {
    text: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    ms: String(ms).padStart(3, "0"),
    iso: `PT${hours}H${minutes}M${seconds}.${String(ms).padStart(3, "0")}S`,
  };
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function renderTime(milliseconds) {
  const time = formatTime(milliseconds);
  timer.innerHTML = `${time.text}<span>.${time.ms}</span>`;
  timer.dateTime = time.iso;
}

function renderProgress(milliseconds) {
  const progress = (milliseconds % RING_DURATION) / RING_DURATION;
  const offset = CIRCLE_CIRCUMFERENCE - progress * CIRCLE_CIRCUMFERENCE;
  progressValue.style.strokeDashoffset = offset;
}

function updateControls() {
  startButton.textContent = elapsedTime > 0 && !running ? "Resume" : "Start";
  startButton.disabled = running;
  pauseButton.disabled = !running;
  lapButton.disabled = !running;
  resetButton.disabled = elapsedTime === 0 && laps.length === 0 && !running;
  statusText.textContent = running ? "Running" : elapsedTime > 0 ? "Paused" : "Ready";
}

function tick(now) {
  elapsedTime = now - startTime;
  renderTime(elapsedTime);
  renderProgress(elapsedTime);
  animationFrameId = requestAnimationFrame(tick);
}

function start() {
  if (running) {
    return;
  }

  running = true;
  startTime = performance.now() - elapsedTime;
  animationFrameId = requestAnimationFrame(tick);
  updateControls();
  playTone(520);
}

function pause() {
  if (!running) {
    return;
  }

  running = false;
  cancelAnimationFrame(animationFrameId);
  animationFrameId = null;
  updateControls();
  playTone(330);
}

function reset() {
  running = false;
  cancelAnimationFrame(animationFrameId);
  animationFrameId = null;
  elapsedTime = 0;
  laps = [];
  renderTime(elapsedTime);
  renderProgress(elapsedTime);
  renderLaps();
  updateControls();
  playTone(220);
}

function recordLap() {
  if (!running) {
    return;
  }

  const previous = laps.length ? laps[0].elapsed : 0;
  const split = elapsedTime - previous;

  laps.unshift({
    number: laps.length + 1,
    elapsed: elapsedTime,
    split,
  });

  if (!bestLap || split < bestLap) {
    bestLap = split;
    localStorage.setItem(STORAGE_KEYS.bestLap, String(bestLap));
  }

  renderBestLap();
  renderLaps();
  updateControls();
  playTone(720);
}

function renderLaps() {
  lapCounter.textContent = String(laps.length);

  if (laps.length === 0) {
    lapsList.replaceChildren(emptyLaps);
    return;
  }

  const fragment = document.createDocumentFragment();

  laps.forEach((lap) => {
    const item = document.createElement("li");
    const elapsed = formatTime(lap.elapsed);
    const split = formatTime(lap.split);

    item.className = "lap-item";
    item.innerHTML = `
      <span class="lap-index" aria-hidden="true">${lap.number}</span>
      <span>
        <span class="lap-title">Lap ${lap.number}</span>
        <span class="lap-time">${elapsed.text}.${elapsed.ms}</span>
      </span>
      <span class="lap-split" aria-label="Split time">+${split.text}.${split.ms}</span>
    `;

    fragment.appendChild(item);
  });

  lapsList.replaceChildren(fragment);
}

function renderBestLap() {
  if (!bestLap) {
    bestLapLabel.textContent = "Best lap: --:--:--.---";
    return;
  }

  const time = formatTime(bestLap);
  bestLapLabel.textContent = `Best lap: ${time.text}.${time.ms}`;
}

function setTheme(theme) {
  body.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEYS.theme, theme);

  themeButtons.forEach((button) => {
    const active = button.dataset.themeOption === theme;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-checked", String(active));
  });

  const darkMode = theme === "dark";
  modeToggle.setAttribute("aria-pressed", String(darkMode));
  modeToggle.setAttribute("aria-label", darkMode ? "Dark mode on" : "Dark mode off");
}

function toggleDarkMode() {
  setTheme(body.dataset.theme === "dark" ? "blue" : "dark");
}

function setSound(enabled) {
  soundEnabled = enabled;
  localStorage.setItem(STORAGE_KEYS.sound, String(soundEnabled));
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute("aria-label", soundEnabled ? "Sound on" : "Sound off");
  soundToggle.querySelector("span").textContent = soundEnabled ? "♪" : "×";
}

function playTone(frequency) {
  if (!soundEnabled) {
    return;
  }

  const AudioEngine = window.AudioContext || window.webkitAudioContext;

  if (!AudioEngine) {
    return;
  }

  audioContext = audioContext || new AudioEngine();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.12);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.13);
}

function addPressFeedback(button) {
  button.classList.add("is-pressed");
  window.setTimeout(() => button.classList.remove("is-pressed"), 150);
}

function handleKeyboard(event) {
  const tagName = event.target.tagName.toLowerCase();

  if (tagName === "input" || tagName === "textarea" || event.target.isContentEditable) {
    return;
  }

  const key = event.key.toLowerCase();

  if (event.code === "Space") {
    event.preventDefault();
    running ? pause() : start();
  }

  if (key === "l") {
    recordLap();
  }

  if (key === "r") {
    reset();
  }

  if (key === "t") {
    toggleDarkMode();
  }
}

startButton.addEventListener("click", () => {
  addPressFeedback(startButton);
  start();
});

pauseButton.addEventListener("click", () => {
  addPressFeedback(pauseButton);
  pause();
});

resetButton.addEventListener("click", () => {
  addPressFeedback(resetButton);
  reset();
});

lapButton.addEventListener("click", () => {
  addPressFeedback(lapButton);
  recordLap();
});

soundToggle.addEventListener("click", () => setSound(!soundEnabled));
modeToggle.addEventListener("click", toggleDarkMode);

themeButtons.forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themeOption));
});

document.addEventListener("keydown", handleKeyboard);

setTheme(localStorage.getItem(STORAGE_KEYS.theme) || "dark");
setSound(soundEnabled);
renderBestLap();
renderTime(elapsedTime);
renderProgress(elapsedTime);
renderLaps();
updateControls();
