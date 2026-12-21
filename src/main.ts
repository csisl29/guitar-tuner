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
const toneBtn = required<HTMLButtonElement>("#tone-btn");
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
let inTuneLatched = false;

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

toneBtn.addEventListener("click", () => {
  void playCurrentTone();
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
    inTuneLatched = false;
    showSelectedString();
    updateStringButtons(false);
    updateToneButton();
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
  setRunningUi(false);
  renderIdle();
}

async function playCurrentTone(): Promise<void> {
  hideError();
  if (selectedIndex === null) {
    return;
  }
  const guitarString = STANDARD_STRINGS[selectedIndex]!;
  try {
    await engine.playReferenceTone(guitarString);
    statusEl.textContent = `Playing ${guitarString.label}`;
    window.setTimeout(() => {
      if (statusEl.textContent?.startsWith("Playing ")) {
        statusEl.textContent = activeStatusText();
      }
    }, 1800);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not play the reference tone.";
    showError(message);
  }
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

function activeStatusText(): string {
  if (!engine.isRunning) {
    return "Press Start first";
  }
  if (selectedIndex === null) {
    return "Select a string";
  }
  return `${STANDARD_STRINGS[selectedIndex]!.label} On`;
}

function showPickString(): void {
  statusEl.textContent = "Select a string";
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteOctave.textContent = "";
  stringLabel.textContent = "Standard tuning";
  displayCents = null;
  inTuneLatched = false;
  setTuneVisuals("idle");
  updateStringButtons(false);
  updateToneButton();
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
  updateToneButton();
}

function renderReading(reading: TunerReading): void {
  if (!engine.isRunning) {
    return;
  }

  if (reading.playingTone) {
    statusEl.textContent = "Playing reference tone";
    return;
  }

  if (selectedIndex === null) {
    showPickString();
    return;
  }

  if (reading.match && reading.cents !== null) {
    const guitarString = STANDARD_STRINGS[selectedIndex]!;
    const cents = reading.cents;
    const status = tuneStatus(cents);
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
    updateToneButton();
    maybeVibrate(inTune);
    return;
  }

  if (reading.cents !== null && displayCents !== null) {
    displayCents = reading.cents;
    const status = tuneStatus(reading.cents);
    inTuneLatched = status === "in-tune";
    setTuneVisuals(status);
    return;
  }

  inTuneLatched = false;
  displayCents = null;
  showSelectedString();
}

function renderIdle(): void {
  inTuneLatched = false;
  displayCents = null;
  statusEl.textContent = "Press Start first";
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteOctave.textContent = "";
  stringLabel.textContent = "Standard tuning";
  setTuneVisuals("idle");
  calloutEl.textContent = "Press Start first";
  hintEl.textContent = "";
  updateStringButtons(false);
  updateToneButton();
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

function updateToneButton(): void {
  toneBtn.disabled = selectedIndex === null;
  if (selectedIndex === null) {
    toneBtn.textContent = "Play tone";
    return;
  }
  toneBtn.textContent = `Play ${STANDARD_STRINGS[selectedIndex]!.label}`;
}

function animateNeedle(): void {
  drawGauge(gauge, displayCents, inTuneLatched);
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
