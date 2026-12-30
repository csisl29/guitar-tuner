import "./style.css";
import { TunerEngine, type TunerReading } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { instrumentFromId } from "./instruments";
import { drawGauge } from "./ui/gauge";
import { SpectrumView } from "./ui/spectrum";
import { getDisplayMode, setupDisplayToggle } from "./ui/display-mode";
import { renderHeadstock, setupGuitarHeadstockSwitch, updateHeadstock } from "./ui/headstock";
import { TuneSession } from "./ui/session";
import { createWindowsTip } from "./ui/windows-tip";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";
import {
  DEFAULT_A4,
  stringFrequency,
  tuneCallout,
  tuneStatus,
  type TuneStatus,
} from "./pitch/notes";

const instrument = instrumentFromId(document.body.dataset.instrument);
const strings = instrument.strings;

const stopBtn = required<HTMLButtonElement>("#stop-btn");
const micPicker = required<HTMLLabelElement>("#mic-picker");
const micSelect = required<HTMLSelectElement>("#mic-select");
const errorEl = required<HTMLElement>("#error");
const windowsTip = createWindowsTip(errorEl);
const noteBlock = required<HTMLElement>("#note-block");
const noteName = required<HTMLElement>("#note-name");
const stringLabel = required<HTMLElement>("#string-label");
const calloutEl = required<HTMLElement>("#tune-callout");
const meterPrompt = required<HTMLElement>("#meter-prompt");
const gauge = required<HTMLCanvasElement>("#gauge");
const headstock = required<HTMLElement>("#headstock");
const stringButtons = [...document.querySelectorAll<HTMLButtonElement>(".string-btn")];

const wakeLock = new ScreenWakeLock();
const session = new TuneSession();
const tunedStrings = new Set<number>();
let selectedIndex: number | null = null;
let displayCents: number | null = null;
let needleCents: number | null = null;
let inTuneLatched = false;
let lastTuneStatus: TuneStatus = "idle";
let starting = false;
let displayFrequency: number | null = null;

const spectrum = new SpectrumView({
  canvas: gauge,
  instrument: instrument.id,
  getTap: () => engine.getSpectrumTap(),
  getState: () => ({
    targetHz: selectedIndex === null ? null : stringFrequency(strings[selectedIndex]!),
    detectedHz: fundamentalNear(displayFrequency, selectedIndex === null ? null : stringFrequency(strings[selectedIndex]!)),
    cents: displayCents,
    inTune: inTuneLatched,
    micOn: engine.isRunning,
  }),
});

/** If the tuner folded a 2nd-harmonic reading back to the fundamental, look near the fundamental. */
function fundamentalNear(detected: number | null, target: number | null): number | null {
  if (detected === null) {
    return null;
  }
  if (target !== null && detected > target * 1.8 && detected < target * 2.2) {
    return detected / 2;
  }
  return detected;
}

function syncSpectrum(): void {
  spectrum.setActive(getDisplayMode() === "resonance" && engine.isRunning);
}

const engine = new TunerEngine({
  onReading: (reading) => {
    renderReading(reading);
  },
  onError: (message) => showError(message),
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

for (const button of stringButtons) {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);
    void selectString(index);
  });
}

headstock.addEventListener("click", (event) => {
  const target = (event.target as Element | null)?.closest<SVGGElement>(".hs-string");
  if (!target) {
    return;
  }
  void selectString(Number(target.dataset.index));
});
headstock.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }
  const target = (event.target as Element | null)?.closest<SVGGElement>(".hs-string");
  if (!target) {
    return;
  }
  event.preventDefault();
  void selectString(Number(target.dataset.index));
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

renderHeadstock(headstock, instrument.id);
if (instrument.id === "acoustic-guitar") {
  setupGuitarHeadstockSwitch(headstock, document.querySelector<HTMLElement>("#headstock-style"), () => {
    updateStringButtons(inTuneLatched);
  });
}

engine.setInstrument(instrument);
engine.setA4(DEFAULT_A4);
drawDisplay();
renderIdle();
animateNeedle();

async function selectString(index: number): Promise<void> {
  hideError();
  selectedIndex = index;
  engine.setLockedIndex(selectedIndex);
  displayCents = null;
  displayFrequency = null;
  needleCents = null;
  inTuneLatched = false;
  lastTuneStatus = "idle";
  session.stop();
  showSelectedString();
  updateStringButtons(false);

  if (!engine.isRunning) {
    await startTuning();
  } else {
    session.start(performance.now());
  }
}

async function startTuning(): Promise<void> {
  if (engine.isRunning || starting) {
    return;
  }

  starting = true;
  try {
    engine.setA4(DEFAULT_A4);
    engine.setLockedIndex(selectedIndex);
    await engine.start();
    await wakeLock.request();
    session.start(performance.now());
    setListeningUi(true);
    syncSpectrum();
    windowsTip.started(engine.micProcessingState.processingEnabled);
    await refreshMicPicker();
    if (selectedIndex !== null) {
      showSelectedString();
    }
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
  selectedIndex = null;
  displayCents = null;
  needleCents = null;
  lastTuneStatus = "idle";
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
  stopBtn.hidden = !listening;
}

function showSelectedString(): void {
  if (selectedIndex === null) {
    renderIdle();
    return;
  }
  const selected = strings[selectedIndex]!;
  noteName.classList.remove("idle");
  noteName.textContent = selected.name;
  stringLabel.textContent = selected.casual;
  setTuneVisuals("idle");
  meterPrompt.hidden = true;
  updateStringButtons(false);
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

  if (selectedIndex === null) {
    return;
  }

  if (reading.match && reading.cents !== null) {
    session.noteHeard(now);
    const selected = strings[selectedIndex]!;
    const cents = reading.cents;
    const status = tuneStatus(cents, lastTuneStatus);
    lastTuneStatus = status;
    const inTune = status === "in-tune";
    inTuneLatched = inTune;
    displayCents = cents;
    displayFrequency = reading.frequency;

    if (session.updateInTune(inTune, now)) {
      tunedStrings.add(selectedIndex);
    }

    noteName.classList.remove("idle");
    noteName.textContent = selected.name;
    setTuneVisuals(status);
    stringLabel.textContent = selected.casual;
    updateStringButtons(inTune);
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
    if (session.updateInTune(inTuneLatched, now) && selectedIndex !== null) {
      tunedStrings.add(selectedIndex);
    }
    setTuneVisuals(status);
    updateStringButtons(inTuneLatched);
    return;
  }

  session.updateInTune(false, now);
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  displayFrequency = null;
  showSelectedString();
}

function renderIdle(): void {
  inTuneLatched = false;
  lastTuneStatus = "idle";
  displayCents = null;
  displayFrequency = null;
  needleCents = null;
  noteName.textContent = "—";
  noteName.classList.add("idle");
  stringLabel.textContent = "";
  meterPrompt.hidden = false;
  setTuneVisuals("idle");
  updateStringButtons(false);
  drawDisplay();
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
  calloutEl.textContent = tuneCallout(status, instrument.calloutStyle);
}

function updateStringButtons(inTune: boolean): void {
  for (const button of stringButtons) {
    const index = Number(button.dataset.index);
    const on = selectedIndex === index;
    const done = tunedStrings.has(index);
    button.classList.toggle("active", on);
    button.classList.toggle("on", on);
    button.classList.toggle("in-tune", inTune && on);
    button.classList.toggle("done", done);
    button.setAttribute("aria-pressed", on ? "true" : "false");
    button.setAttribute(
      "aria-label",
      `${strings[index]!.casual}${done ? ", tuned" : ""}${on ? ", selected" : ""}`,
    );
  }
  updateHeadstock(
    headstock,
    selectedIndex,
    tunedStrings,
    inTune,
    lastTuneStatus,
    engine.isRunning && selectedIndex !== null && displayCents !== null,
  );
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
