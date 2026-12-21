import "./style.css";
import { TunerEngine, type TunerReading } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { drawGauge } from "./ui/gauge";
import {
  DEFAULT_A4,
  STANDARD_STRINGS,
  tuneAction,
  tuneCallout,
  tuneStatus,
  type TuneStatus,
} from "./pitch/notes";

const startBtn = required<HTMLButtonElement>("#start-btn");
const offBtn = required<HTMLButtonElement>("#off-btn");
const startStatusEl = required<HTMLElement>("#start-status");
const statusEl = required<HTMLElement>("#status");
const errorEl = required<HTMLElement>("#error");
const stepStart = required<HTMLElement>("#step-start");
const stepTune = required<HTMLElement>("#step-tune");
const noteBlock = required<HTMLElement>("#note-block");
const noteName = required<HTMLElement>("#note-name");
const noteOctave = required<HTMLElement>("#note-octave");
const stringLabel = required<HTMLElement>("#string-label");
const calloutEl = required<HTMLElement>("#tune-callout");
const hintEl = required<HTMLElement>("#tune-hint");
const gauge = required<HTMLCanvasElement>("#gauge");
const stringButtons = [...document.querySelectorAll<HTMLButtonElement>(".string-btn")];

const wakeLock = new ScreenWakeLock();
let selectedIndex: number | null = null;
let displayCents: number | null = null;
let needleCents: number | null = null;
let inTuneLatched = false;
let lastTuneStatus: TuneStatus = "idle";

const engine = new TunerEngine({
  onReading: (reading) => {
    renderReading(reading);
  },
  onError: (message) => showError(message),
});

startBtn.addEventListener("click", () => {
  void startTuning();
});

offBtn.addEventListener("click", () => {
  void stopTuning();
});

for (const button of stringButtons) {
  button.addEventListener("click", () => {
    if (!engine.isRunning) {
      return;
    }
    const index = Number(button.dataset.index);
    selectedIndex = index;
    engine.setLockedIndex(selectedIndex);
    displayCents = null;
    needleCents = null;
    inTuneLatched = false;
    lastTuneStatus = "idle";
    showSelectedString();
    updateStringButtons(false);
  });
}

document.addEventListener("visibilitychange", () => {
  void wakeLock.reacquireIfNeeded();
});

window.addEventListener("resize", () => {
  drawGauge(gauge, displayCents, inTuneLatched);
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    });
  });
}

engine.setA4(DEFAULT_A4);
drawGauge(gauge, null, false);
renderIdle();
animateNeedle();

async function startTuning(): Promise<void> {
  hideError();
  if (engine.isRunning) {
    return;
  }

  startBtn.disabled = true;
  startBtn.textContent = "Starting…";
  try {
    engine.setA4(DEFAULT_A4);
    engine.setLockedIndex(selectedIndex);
    await engine.start();
    await wakeLock.request();
    setRunningUi(true);
    if (selectedIndex === null) {
      showPickString();
    } else {
      showSelectedString();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start the microphone.";
    showError(message);
    setRunningUi(false);
  } finally {
    startBtn.disabled = engine.isRunning;
  }
}

async function stopTuning(): Promise<void> {
  if (!engine.isRunning) {
    return;
  }
  engine.stop();
  await wakeLock.release();
  selectedIndex = null;
  displayCents = null;
  needleCents = null;
  lastTuneStatus = "idle";
  setRunningUi(false);
  renderIdle();
}

function setRunningUi(running: boolean): void {
  startBtn.textContent = running ? "Mic on" : "Start";
  startBtn.classList.toggle("running", running);
  startBtn.disabled = running;
  offBtn.disabled = !running;
  startStatusEl.textContent = running ? "Microphone on" : "Microphone off";
  stepStart.classList.toggle("is-running", running);
  stepTune.classList.toggle("is-waiting", !running);
  stepTune.classList.toggle("is-active", running);
  setStringButtonsEnabled(running);
}

function showPickString(): void {
  statusEl.textContent = "Select a string";
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteOctave.textContent = "";
  stringLabel.textContent = "Standard tuning";
  displayCents = null;
  needleCents = null;
  inTuneLatched = false;
  lastTuneStatus = "idle";
  setTuneVisuals("idle");
  updateStringButtons(false);
}

function showSelectedString(): void {
  if (selectedIndex === null) {
    showPickString();
    return;
  }
  const guitarString = STANDARD_STRINGS[selectedIndex]!;
  noteName.classList.remove("idle");
  noteName.textContent = guitarString.name;
  noteOctave.textContent = String(guitarString.octave);
  stringLabel.textContent = `${guitarString.spoken} · On`;
  statusEl.textContent = `${guitarString.label} On`;
  setTuneVisuals("idle");
  calloutEl.textContent = "Pluck the string";
  hintEl.textContent = "";
  updateStringButtons(false);
}

function renderReading(reading: TunerReading): void {
  if (!engine.isRunning) {
    return;
  }

  if (selectedIndex === null) {
    showPickString();
    return;
  }

  if (reading.match && reading.cents !== null) {
    const guitarString = STANDARD_STRINGS[selectedIndex]!;
    const cents = reading.cents;
    const status = tuneStatus(cents, lastTuneStatus);
    lastTuneStatus = status;
    const inTune = status === "in-tune";
    inTuneLatched = inTune;
    displayCents = cents;

    noteName.classList.remove("idle");
    noteName.textContent = guitarString.name;
    noteOctave.textContent = String(guitarString.octave);
    setTuneVisuals(status);
    stringLabel.textContent = `${guitarString.spoken} · On`;
    statusEl.textContent = `${guitarString.label} On`;
    updateStringButtons(inTune);
    maybeVibrate(inTune);
    return;
  }

  if (reading.cents !== null && displayCents !== null) {
    displayCents = reading.cents;
    const status = tuneStatus(reading.cents, lastTuneStatus);
    lastTuneStatus = status;
    inTuneLatched = status === "in-tune";
    setTuneVisuals(status);
    return;
  }

  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  showSelectedString();
}

function renderIdle(): void {
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  needleCents = null;
  statusEl.textContent = "Press Start first";
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteOctave.textContent = "";
  stringLabel.textContent = "Standard tuning";
  setTuneVisuals("idle");
  calloutEl.textContent = "Press Start first";
  hintEl.textContent = "";
  updateStringButtons(false);
  drawGauge(gauge, null, false);
}

function setTuneVisuals(status: TuneStatus): void {
  noteBlock.classList.toggle("in-tune", status === "in-tune");
  noteBlock.classList.toggle("flat", status === "flat");
  noteBlock.classList.toggle("sharp", status === "sharp");
  calloutEl.classList.toggle("idle", status === "idle");
  calloutEl.classList.toggle("in-tune", status === "in-tune");
  calloutEl.classList.toggle("flat", status === "flat");
  calloutEl.classList.toggle("sharp", status === "sharp");
  hintEl.classList.toggle("in-tune", status === "in-tune");
  hintEl.classList.toggle("flat", status === "flat");
  hintEl.classList.toggle("sharp", status === "sharp");
  if (status === "idle") {
    calloutEl.textContent = engine.isRunning
      ? selectedIndex === null
        ? "Select a string"
        : "Pluck the string"
      : "Press Start first";
    hintEl.textContent = "";
    return;
  }
  calloutEl.textContent = tuneCallout(status);
  hintEl.textContent = tuneAction(status);
}

function setStringButtonsEnabled(enabled: boolean): void {
  for (const button of stringButtons) {
    button.disabled = !enabled;
  }
}

function updateStringButtons(inTune: boolean): void {
  for (const button of stringButtons) {
    const index = Number(button.dataset.index);
    const on = selectedIndex === index;
    button.classList.toggle("active", on);
    button.classList.toggle("locked", on);
    button.classList.toggle("on", on);
    button.classList.toggle("in-tune", inTune && on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }
}

function animateNeedle(): void {
  if (displayCents === null) {
    needleCents = null;
  } else if (needleCents === null) {
    needleCents = displayCents;
  } else {
    const delta = displayCents - needleCents;
    const alpha = Math.abs(delta) > 18 ? 0.42 : 0.22;
    needleCents += delta * alpha;
  }
  drawGauge(gauge, needleCents, inTuneLatched);
  requestAnimationFrame(animateNeedle);
}

let lastVibrateAt = 0;
function maybeVibrate(inTune: boolean): void {
  if (!inTune || !("vibrate" in navigator)) {
    return;
  }
  const now = performance.now();
  if (now - lastVibrateAt < 900) {
    return;
  }
  lastVibrateAt = now;
  navigator.vibrate(18);
}

function showError(message: string): void {
  errorEl.hidden = false;
  errorEl.textContent = message;
}

function hideError(): void {
  errorEl.hidden = true;
  errorEl.textContent = "";
}

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Missing element ${selector}`);
  }
  return element;
}
