import "./style.css";
import { TunerEngine, type TunerReading } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { INSTRUMENTS } from "./instruments";
import { drawGauge } from "./ui/gauge";
import { SpectrumView } from "./ui/spectrum";
import { getDisplayMode, setupDisplayToggle } from "./ui/display-mode";
import { TuneSession } from "./ui/session";
import { createWindowsTip } from "./ui/windows-tip";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";
import { DEFAULT_A4, tuneCallout, tuneStatus, type TuneStatus } from "./pitch/notes";

const instrument = INSTRUMENTS.chromatic;

const startBtn = required<HTMLButtonElement>("#start-btn");
const stopBtn = required<HTMLButtonElement>("#stop-btn");
const micPicker = required<HTMLLabelElement>("#mic-picker");
const micSelect = required<HTMLSelectElement>("#mic-select");
const errorEl = required<HTMLElement>("#error");
const windowsTip = createWindowsTip(errorEl);
const noteBlock = required<HTMLElement>("#note-block");
const noteName = required<HTMLElement>("#note-name");
const noteHz = required<HTMLElement>("#note-hz");
const calloutEl = required<HTMLElement>("#tune-callout");
const meterPrompt = required<HTMLElement>("#meter-prompt");
const gauge = required<HTMLCanvasElement>("#gauge");

const wakeLock = new ScreenWakeLock();
const session = new TuneSession();
let displayCents: number | null = null;
let needleCents: number | null = null;
let inTuneLatched = false;
let lastTuneStatus: TuneStatus = "idle";
let starting = false;
let heldInTune = false;
let displayFrequency: number | null = null;
let displayTargetHz: number | null = null;

const spectrum = new SpectrumView({
  canvas: gauge,
  instrument: "chromatic",
  getTap: () => engine.getSpectrumTap(),
  getState: () => ({
    // Chromatic: the target line is the nearest note to the detected pitch.
    targetHz: displayCents === null ? null : displayTargetHz,
    detectedHz: displayFrequency,
    cents: displayCents,
    inTune: inTuneLatched,
    micOn: engine.isRunning,
  }),
});

function syncSpectrum(): void {
  spectrum.setActive(getDisplayMode() === "resonance" && engine.isRunning);
}

const engine = new TunerEngine({
  onReading: (reading) => {
    renderReading(reading);
  },
  onError: (message) => showError(message),
});

startBtn.addEventListener("click", () => {
  void startTuning();
});

stopBtn.addEventListener("click", () => {
  void stopTuning();
});

micSelect.addEventListener("change", () => {
  void switchMic(micSelect.value);
});

navigator.mediaDevices?.addEventListener?.("devicechange", () => {
  if (engine.isRunning) {
    void refreshMicPicker();
  }
});

document.addEventListener("visibilitychange", () => {
  void wakeLock.reacquireIfNeeded();
});

window.addEventListener("resize", () => {
  drawDisplay();
});

setupDisplayToggle(() => {
  syncSpectrum();
  drawDisplay();
});

function drawDisplay(): void {
  if (getDisplayMode() === "resonance") {
    spectrum.redraw();
  } else {
    drawGauge(gauge, needleCents, inTuneLatched);
  }
}

registerAppWorker();
setupShare();

engine.setInstrument(instrument);
engine.setA4(DEFAULT_A4);
engine.setLockedIndex(0);
drawDisplay();
renderIdle();
animateNeedle();

async function startTuning(): Promise<void> {
  if (engine.isRunning || starting) {
    return;
  }

  starting = true;
  hideError();
  try {
    engine.setA4(DEFAULT_A4);
    engine.setLockedIndex(0);
    await engine.start();
    await wakeLock.request();
    session.start(performance.now());
    setListeningUi(true);
    syncSpectrum();
    windowsTip.started(engine.micProcessingState.processingEnabled);
    await refreshMicPicker();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start the microphone.";
    showError(message);
    setListeningUi(false);
    hideMicPicker();
  } finally {
    starting = false;
  }
}

async function stopTuning(): Promise<void> {
  if (!engine.isRunning) {
    return;
  }
  engine.stop();
  syncSpectrum();
  windowsTip.stopped();
  session.stop();
  await wakeLock.release();
  displayCents = null;
  needleCents = null;
  lastTuneStatus = "idle";
  heldInTune = false;
  setListeningUi(false);
  hideMicPicker();
  renderIdle();
}

async function refreshMicPicker(): Promise<void> {
  if (!engine.isRunning || !navigator.mediaDevices?.enumerateDevices) {
    hideMicPicker();
    return;
  }

  const devices = (await navigator.mediaDevices.enumerateDevices()).filter(
    (device) => device.kind === "audioinput" && device.deviceId,
  );
  if (devices.length < 2) {
    hideMicPicker();
    return;
  }

  const current = engine.activeDeviceId ?? devices[0]!.deviceId;
  micSelect.replaceChildren(
    ...devices.map((device, index) => {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label.trim() || `Microphone ${index + 1}`;
      option.selected = device.deviceId === current;
      return option;
    }),
  );
  micPicker.hidden = false;
}

async function switchMic(deviceId: string): Promise<void> {
  if (!deviceId || deviceId === engine.activeDeviceId) {
    return;
  }
  try {
    await engine.switchMicrophone(deviceId);
    windowsTip.started(engine.micProcessingState.processingEnabled);
    hideError();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not switch microphones.";
    showError(message);
    await refreshMicPicker();
  }
}

function hideMicPicker(): void {
  micPicker.hidden = true;
  micSelect.replaceChildren();
}

function setListeningUi(listening: boolean): void {
  startBtn.hidden = false;
  startBtn.classList.toggle("listening", listening);
  startBtn.setAttribute("aria-pressed", listening ? "true" : "false");
  startBtn.textContent = listening ? "Listening" : "Start";
  stopBtn.hidden = !listening;
  meterPrompt.hidden = listening;
}

function renderReading(reading: TunerReading): void {
  if (!engine.isRunning) {
    return;
  }
  windowsTip.reading(reading.listening, reading.match !== null && reading.cents !== null);

  const now = performance.now();
  if (session.shouldAutoStop(now)) {
    void stopTuning();
    return;
  }

  if (reading.match && reading.cents !== null) {
    session.noteHeard(now);
    const cents = reading.cents;
    const status = tuneStatus(cents, lastTuneStatus);
    lastTuneStatus = status;
    const inTune = status === "in-tune";
    inTuneLatched = inTune;
    displayCents = cents;
    displayFrequency = reading.frequency;
    displayTargetHz = reading.match.targetFrequency;
    heldInTune = session.updateInTune(inTune, now);

    noteName.classList.remove("idle");
    noteName.textContent = reading.match.guitarString.label;
    noteHz.textContent = formatHz(reading.frequency ?? reading.match.targetFrequency);
    noteBlock.classList.toggle("is-held", heldInTune);
    setTuneVisuals(status);
    maybeVibrate(inTune);
    return;
  }

  if (reading.cents !== null && displayCents !== null) {
    session.noteHeard(now);
    displayCents = reading.cents;
    displayFrequency = reading.frequency ?? displayFrequency;
    const status = tuneStatus(reading.cents, lastTuneStatus);
    lastTuneStatus = status;
    inTuneLatched = status === "in-tune";
    heldInTune = session.updateInTune(inTuneLatched, now);
    noteBlock.classList.toggle("is-held", heldInTune);
    setTuneVisuals(status);
    return;
  }

  session.updateInTune(false, now);
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  displayFrequency = null;
  displayTargetHz = null;
  heldInTune = false;
  showListeningIdle();
}

function renderIdle(): void {
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  displayFrequency = null;
  displayTargetHz = null;
  needleCents = null;
  heldInTune = false;
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteHz.textContent = "";
  noteBlock.classList.remove("is-held");
  meterPrompt.hidden = false;
  setTuneVisuals("idle");
  drawDisplay();
}

function showListeningIdle(): void {
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  heldInTune = false;
  noteName.textContent = "—";
  noteName.classList.add("idle");
  noteHz.textContent = "";
  noteBlock.classList.remove("is-held");
  setTuneVisuals("idle");
}

function setTuneVisuals(status: TuneStatus): void {
  noteBlock.classList.toggle("in-tune", status === "in-tune");
  noteBlock.classList.toggle("flat", status === "flat");
  noteBlock.classList.toggle("sharp", status === "sharp");
  calloutEl.classList.toggle("idle", status === "idle");
  calloutEl.classList.toggle("in-tune", status === "in-tune");
  calloutEl.classList.toggle("flat", status === "flat");
  calloutEl.classList.toggle("sharp", status === "sharp");
  if (status === "idle") {
    calloutEl.textContent = "";
    return;
  }
  calloutEl.textContent = tuneCallout(status);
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
  if (getDisplayMode() === "dial") {
    drawDisplay();
  }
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

function formatHz(frequency: number): string {
  return `${frequency.toFixed(1)} Hz`;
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
