import "./style.css";
import { TunerEngine, type TunerReading } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { drawGauge } from "./ui/gauge";
import {
  DEFAULT_A4,
  STANDARD_STRINGS,
  formatCents,
  tuneAction,
  tuneCallout,
  tuneStatus,
  type TuneStatus,
} from "./pitch/notes";

const micBtn = required<HTMLButtonElement>("#mic-btn");
const toneBtn = required<HTMLButtonElement>("#tone-btn");
const a4Select = required<HTMLSelectElement>("#a4");
const statusEl = required<HTMLElement>("#status");
const errorEl = required<HTMLElement>("#error");
const noteBlock = required<HTMLElement>("#note-block");
const noteName = required<HTMLElement>("#note-name");
const noteOctave = required<HTMLElement>("#note-octave");
const stringLabel = required<HTMLElement>("#string-label");
const centsEl = required<HTMLElement>("#cents");
const calloutEl = required<HTMLElement>("#tune-callout");
const hintEl = required<HTMLElement>("#tune-hint");
const gauge = required<HTMLCanvasElement>("#gauge");
const stringButtons = [...document.querySelectorAll<HTMLButtonElement>(".string-btn")];

const wakeLock = new ScreenWakeLock();
let lockedIndex: number | null = null;
let a4 = DEFAULT_A4;
let latest: TunerReading | null = null;
let displayCents: number | null = null;
let inTuneLatched = false;
let displayStatus: TuneStatus = "idle";

const engine = new TunerEngine({
  onReading: (reading) => {
    latest = reading;
    renderReading(reading);
  },
  onError: (message) => showError(message),
});

micBtn.addEventListener("click", () => {
  void toggleMic();
});

toneBtn.addEventListener("click", () => {
  void playCurrentTone();
});

a4Select.addEventListener("change", () => {
  a4 = Number(a4Select.value) || DEFAULT_A4;
  engine.setA4(a4);
});

for (const button of stringButtons) {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    if (lockedIndex === index) {
      lockedIndex = null;
    } else {
      lockedIndex = index;
    }
    engine.setLockedIndex(lockedIndex);
    updateStringButtons(latest?.match?.index ?? lockedIndex, false);
    updateToneButton();
    if (!engine.isRunning) {
      previewLockedString();
    }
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

drawGauge(gauge, null, false);
setTuneVisuals("idle");
updateToneButton();
animateNeedle();

async function toggleMic(): Promise<void> {
  hideError();
  if (engine.isRunning) {
    engine.stop();
    await wakeLock.release();
    micBtn.textContent = "Start";
    micBtn.classList.remove("running");
    statusEl.textContent = "Tap Start, then pluck a string";
    latest = null;
    displayCents = null;
    renderIdle();
    return;
  }

  micBtn.disabled = true;
  micBtn.textContent = "Starting…";
  try {
    engine.setA4(a4);
    engine.setLockedIndex(lockedIndex);
    await engine.start();
    await wakeLock.request();
    micBtn.textContent = "Stop";
    micBtn.classList.add("running");
    statusEl.textContent = lockedIndex === null ? "Listening · auto" : `Listening · locked ${STANDARD_STRINGS[lockedIndex]!.label}`;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start the microphone.";
    showError(message);
    micBtn.textContent = "Start";
    micBtn.classList.remove("running");
  } finally {
    micBtn.disabled = false;
  }
}

async function playCurrentTone(): Promise<void> {
  hideError();
  const index = lockedIndex ?? latest?.match?.index ?? null;
  if (index === null) {
    return;
  }
  const guitarString = STANDARD_STRINGS[index]!;
  try {
    await engine.playReferenceTone(guitarString);
    statusEl.textContent = `Playing ${guitarString.label}`;
    window.setTimeout(() => {
      if (statusEl.textContent?.startsWith("Playing ")) {
        statusEl.textContent = idleStatusText();
      }
    }, 1800);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not play the reference tone.";
    showError(message);
  }
}

function idleStatusText(): string {
  if (engine.isRunning) {
    return lockedIndex === null
      ? "Listening · auto"
      : `Listening · locked ${STANDARD_STRINGS[lockedIndex]!.label}`;
  }
  if (lockedIndex !== null) {
    return `Locked ${STANDARD_STRINGS[lockedIndex]!.label} · tap Start to tune`;
  }
  return "Tap Start, then pluck a string";
}

function previewLockedString(): void {
  if (lockedIndex === null) {
    renderIdle();
    return;
  }
  const guitarString = STANDARD_STRINGS[lockedIndex]!;
  noteName.classList.remove("idle");
  noteName.textContent = guitarString.name;
  noteOctave.textContent = String(guitarString.octave);
  stringLabel.textContent = `${guitarString.spoken} · locked`;
  statusEl.textContent = `Locked ${guitarString.label} · tap Start to tune`;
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

  if (reading.match && reading.cents !== null) {
    const guitarString = reading.match.guitarString;
    const cents = reading.cents;
    const status = tuneStatus(cents);
    const inTune = status === "in-tune";
    inTuneLatched = inTune;
    displayCents = cents;
    displayStatus = status;

    noteName.classList.remove("idle");
    noteName.textContent = guitarString.name;
    noteOctave.textContent = String(guitarString.octave);
    setTuneVisuals(status);
    stringLabel.textContent =
      lockedIndex === null
        ? `${guitarString.spoken} · auto`
        : `${guitarString.spoken} · locked`;
    centsEl.textContent = `${formatCents(cents)}¢`;
    statusEl.textContent =
      lockedIndex === null ? "Listening · auto" : `Listening · locked ${guitarString.label}`;
    updateStringButtons(reading.match.index, inTune);
    updateToneButton();
    maybeVibrate(inTune);
    return;
  }

  if (reading.cents !== null && displayCents !== null) {
    displayCents = reading.cents;
    displayStatus = tuneStatus(reading.cents);
    inTuneLatched = displayStatus === "in-tune";
    centsEl.textContent = `${formatCents(reading.cents)}¢`;
    setTuneVisuals(displayStatus);
    return;
  }

  inTuneLatched = false;
  displayCents = null;
  displayStatus = "idle";
  if (lockedIndex !== null) {
    const guitarString = STANDARD_STRINGS[lockedIndex]!;
    noteName.textContent = guitarString.name;
    noteOctave.textContent = String(guitarString.octave);
    stringLabel.textContent = `${guitarString.spoken} · locked`;
  } else {
    noteName.textContent = "—";
    noteName.classList.add("idle");
    noteOctave.textContent = "";
    stringLabel.textContent = "Standard tuning";
  }
  centsEl.textContent = "—";
  setTuneVisuals("idle");
  updateStringButtons(lockedIndex, false);
  updateToneButton();
}

function renderIdle(): void {
  inTuneLatched = false;
  displayStatus = "idle";
  centsEl.textContent = "—";
  setTuneVisuals("idle");
  if (lockedIndex === null) {
    noteName.textContent = "—";
    noteName.classList.add("idle");
    noteOctave.textContent = "";
    stringLabel.textContent = "Standard tuning";
  } else {
    previewLockedString();
  }
  updateStringButtons(lockedIndex, false);
  updateToneButton();
  drawGauge(gauge, null, false);
}

function setTuneVisuals(status: TuneStatus): void {
  noteBlock.classList.toggle("in-tune", status === "in-tune");
  noteBlock.classList.toggle("flat", status === "flat");
  noteBlock.classList.toggle("sharp", status === "sharp");
  centsEl.classList.toggle("in-tune", status === "in-tune");
  centsEl.classList.toggle("flat", status === "flat");
  centsEl.classList.toggle("sharp", status === "sharp");
  calloutEl.classList.toggle("idle", status === "idle");
  calloutEl.classList.toggle("in-tune", status === "in-tune");
  calloutEl.classList.toggle("flat", status === "flat");
  calloutEl.classList.toggle("sharp", status === "sharp");
  hintEl.classList.toggle("in-tune", status === "in-tune");
  hintEl.classList.toggle("flat", status === "flat");
  hintEl.classList.toggle("sharp", status === "sharp");
  calloutEl.textContent = tuneCallout(status);
  hintEl.textContent = tuneAction(status);
}

function updateStringButtons(activeIndex: number | null, inTune: boolean): void {
  for (const button of stringButtons) {
    const index = Number(button.dataset.index);
    button.classList.toggle("active", activeIndex === index);
    button.classList.toggle("locked", lockedIndex === index);
    button.classList.toggle("in-tune", inTune && activeIndex === index);
  }
}

function updateToneButton(): void {
  const index = lockedIndex ?? latest?.match?.index ?? null;
  toneBtn.disabled = index === null;
  if (index === null) {
    toneBtn.textContent = "Play tone";
    return;
  }
  toneBtn.textContent = `Play ${STANDARD_STRINGS[index]!.label}`;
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
