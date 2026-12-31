import "./style.css";
import { TunerEngine } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { INSTRUMENTS } from "./instruments";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";
import { createWindowsTip } from "./ui/windows-tip";
import {
  CHORDS_BY_INSTRUMENT,
  CHORD_ROOTS,
  CHORD_TYPES,
  getChord,
  getVoicingsFor,
  type ChordInstrument,
  type ChordTypeId,
  type ChordVoicing,
} from "./chords/catalog";
import { type ChordAnalysis } from "./chords/analyze";
import { renderChordDiagramSvg } from "./chords/diagram";
import { ChordListener, type ListenPhase } from "./chords/session";
import { loadSavedChordId, saveChordId } from "./chords/storage";

function required<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error("Missing required element: " + selector);
  }
  return el;
}

function parseChordInstrument(raw: string | undefined): ChordInstrument {
  if (raw === "ukulele" || raw === "baritone" || raw === "guitalele") {
    return raw;
  }
  return "guitar";
}

function engineInstrumentFor(inst: ChordInstrument) {
  if (inst === "ukulele") return INSTRUMENTS.ukulele;
  if (inst === "baritone") return INSTRUMENTS["baritone-ukulele"];
  if (inst === "guitalele") return INSTRUMENTS.guitalele;
  return INSTRUMENTS["acoustic-guitar"];
}

const instrument: ChordInstrument = parseChordInstrument(document.body.dataset.chordInstrument);
const beginnerChords = CHORDS_BY_INSTRUMENT[instrument];

const chipRow = required<HTMLElement>("#chord-chips");
const moreToggle = required<HTMLButtonElement>("#more-chords-btn");
const morePanel = required<HTMLElement>("#more-chords-panel");
const rootSelect = required<HTMLSelectElement>("#chord-root");
const typeSelect = required<HTMLSelectElement>("#chord-type");
const shapeRow = required<HTMLElement>("#chord-shapes");
const diagramWrap = required<HTMLElement>("#chord-diagram");
const verdictBox = required<HTMLElement>("#chord-result");
const verdictHeadline = required<HTMLElement>("#chord-verdict");
const verdictTip = required<HTMLElement>("#chord-tip");
const tuneHint = required<HTMLElement>("#chord-tune-hint");
const listenBtn = required<HTMLButtonElement>("#listen-btn");
const micPicker = required<HTMLLabelElement>("#mic-picker");
const micSelect = required<HTMLSelectElement>("#mic-select");
const errorEl = required<HTMLElement>("#error");
// Windows / Mac microphone tips. On chord pages one analysed strum with notes heard counts as "locked".
const platformTip = createWindowsTip(errorEl, undefined, { mode: "chords" });
let tipTimer = 0;

function startTipTimer(): void {
  stopTipTimer();
  // The chord listener has no continuous readings, so re-check the 4.5 s "nothing heard" timer.
  tipTimer = window.setInterval(() => platformTip.reading(true, false), 500);
}

function stopTipTimer(): void {
  if (tipTimer) {
    window.clearInterval(tipTimer);
    tipTimer = 0;
  }
}

const wakeLock = new ScreenWakeLock();
const defaultChord = beginnerChords[0]!;
let selectedChord: ChordVoicing =
  getChord(instrument, loadSavedChordId(instrument) ?? defaultChord.id) ?? defaultChord;
let moreOpen = false;
let starting = false;
let lastAnalysis: ChordAnalysis | null = null;

const engine = new TunerEngine({
  onReading: () => {
    // ChordChecker reads the raw microphone stream via getSpectrumTap().
  },
  onError: (message) => showError(message),
});
engine.setInstrument(engineInstrumentFor(instrument));

const listener = new ChordListener({
  getTap: () => engine.getSpectrumTap(),
  getTarget: () => selectedChord,
  onPhase: (phase) => renderPhase(phase),
  onResult: (analysis) => {
    lastAnalysis = analysis;
    renderAnalysis(analysis);
    platformTip.reading(true, analysis.ringingCount > 0);
  },
});

function populatePickers(): void {
  rootSelect.replaceChildren(
    ...CHORD_ROOTS.map((r) => {
      const opt = document.createElement("option");
      opt.value = String(r.pc);
      opt.textContent = r.pickerLabel;
      return opt;
    }),
  );
  typeSelect.replaceChildren(
    ...CHORD_TYPES.map((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.label;
      return opt;
    }),
  );
}

function renderChips(): void {
  chipRow.innerHTML = "";
  for (const chord of beginnerChords) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = chord.subtitle ? "chord-chip chord-chip-subtitled" : "chord-chip";
    btn.dataset.chord = chord.id;
    if (chord.subtitle) {
      const nameEl = document.createElement("span");
      nameEl.className = "chord-chip-name";
      nameEl.textContent = chord.name;
      const subEl = document.createElement("span");
      subEl.className = "chord-chip-sub";
      subEl.textContent = chord.subtitle;
      btn.append(nameEl, subEl);
    } else {
      btn.textContent = chord.name;
    }
    btn.setAttribute("aria-pressed", String(chord.id === selectedChord.id));
    btn.addEventListener("click", () => selectChord(chord.id));
    chipRow.append(btn);
  }
}

function renderShapePills(): void {
  const voicings = getVoicingsFor(instrument, selectedChord.rootPc, selectedChord.type);
  shapeRow.innerHTML = "";
  for (const v of voicings) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chord-shape-btn";
    btn.dataset.chord = v.id;
    btn.textContent = v.shapeLabel;
    btn.setAttribute("aria-pressed", String(v.id === selectedChord.id));
    btn.addEventListener("click", () => selectChord(v.id));
    shapeRow.append(btn);
  }
}

function updateMoreToggleLabel(): void {
  const isCustom = !selectedChord.isBeginner;
  moreToggle.classList.toggle("has-custom", isCustom);
  moreToggle.setAttribute("aria-expanded", String(moreOpen));
  const arrow = moreOpen ? "▴" : "▾";
  if (isCustom && !moreOpen) {
    moreToggle.textContent = "More chords · " + selectedChord.name + " (" + selectedChord.shapeLabel + ") " + arrow;
  } else {
    moreToggle.textContent = "More chords " + arrow;
  }
}

function setMoreOpen(open: boolean): void {
  moreOpen = open;
  morePanel.hidden = !open;
  updateMoreToggleLabel();
}

function syncControls(): void {
  for (const btn of chipRow.querySelectorAll<HTMLButtonElement>(".chord-chip")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.chord === selectedChord.id));
  }
  rootSelect.value = String(selectedChord.rootPc);
  typeSelect.value = selectedChord.type;
  renderShapePills();
  updateMoreToggleLabel();
}

function selectChord(id: string): void {
  const next = getChord(instrument, id);
  if (!next) return;
  selectedChord = next;
  saveChordId(instrument, next.id);
  lastAnalysis = null;
  syncControls();
  renderIdleDiagram();
  if (engine.isRunning) {
    listener.resetForStrum();
    renderPhase("waiting");
  } else {
    renderIdleCopy();
  }
}

function onRootOrTypeChange(): void {
  const pc = Number(rootSelect.value);
  const type = typeSelect.value as ChordTypeId;
  const voicings = getVoicingsFor(instrument, pc, type);
  if (voicings.length > 0) {
    selectChord(voicings[0]!.id);
  }
}

function renderIdleDiagram(): void {
  diagramWrap.innerHTML = renderChordDiagramSvg(selectedChord);
}

function chordDisplayHeading(chord: ChordVoicing): string {
  if (chord.subtitle) {
    return chord.name + " chord · " + chord.subtitle;
  }
  return chord.name + " chord";
}

function renderIdleCopy(): void {
  verdictBox.dataset.state = "idle";
  verdictHeadline.textContent = chordDisplayHeading(selectedChord);
  verdictTip.textContent = "Tap Start, then strum once.";
  tuneHint.hidden = true;
}

function renderPhase(phase: ListenPhase): void {
  if (phase === "waiting") {
    if (!lastAnalysis) {
      verdictBox.dataset.state = "listening";
      verdictHeadline.textContent = "Strum now…";
      verdictTip.textContent = "Play " + selectedChord.name + " once and let it ring.";
      tuneHint.hidden = true;
    }
  } else if (phase === "capturing") {
    verdictBox.dataset.state = "listening";
    verdictHeadline.textContent = "Listening…";
    verdictTip.textContent = "Let the strings ring out.";
  }
}

function renderAnalysis(analysis: ChordAnalysis): void {
  const states = analysis.strings.map((s) => s.status);
  diagramWrap.innerHTML = renderChordDiagramSvg(analysis.target, states);
  verdictBox.dataset.state = analysis.verdict;
  verdictHeadline.textContent = analysis.headline;
  verdictTip.textContent = analysis.tip;
  tuneHint.hidden = !analysis.outOfTune || analysis.verdict === "wrong-chord";
}

function showError(message: string): void {
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function hideError(): void {
  errorEl.textContent = "";
  errorEl.hidden = true;
}

async function refreshMicPicker(): Promise<void> {
  if (!engine.isRunning || !navigator.mediaDevices?.enumerateDevices) {
    micPicker.hidden = true;
    return;
  }
  try {
    const devices = (await navigator.mediaDevices.enumerateDevices()).filter(
      (d) => d.kind === "audioinput" && d.deviceId,
    );
    if (devices.length < 2) {
      micPicker.hidden = true;
      return;
    }
    const current = engine.activeDeviceId ?? devices[0]!.deviceId;
    micSelect.replaceChildren(
      ...devices.map((d, idx) => {
        const opt = document.createElement("option");
        opt.value = d.deviceId;
        opt.textContent = d.label.trim() || "Microphone " + (idx + 1);
        opt.selected = d.deviceId === current;
        return opt;
      }),
    );
    micPicker.hidden = false;
  } catch {
    micPicker.hidden = true;
  }
}

async function startListening(deviceId?: string): Promise<void> {
  if (starting || engine.isRunning) return;
  starting = true;
  hideError();
  try {
    await engine.start(deviceId);
    void wakeLock.request();
    lastAnalysis = null;
    renderIdleDiagram();
    listener.start();
    platformTip.started(engine.micProcessingState.processingEnabled);
    startTipTimer();
    listenBtn.textContent = "Stop";
    listenBtn.classList.add("listening");
    listenBtn.setAttribute("aria-pressed", "true");
    void refreshMicPicker();
  } catch (err) {
    showError(err instanceof Error ? err.message : "Could not start the microphone.");
    await stopListening();
  } finally {
    starting = false;
  }
}

async function stopListening(): Promise<void> {
  stopTipTimer();
  platformTip.stopped();
  listener.stop();
  await engine.stop();
  void wakeLock.release();
  listenBtn.textContent = "Start";
  listenBtn.classList.remove("listening");
  listenBtn.setAttribute("aria-pressed", "false");
  micPicker.hidden = true;
  if (!lastAnalysis) {
    renderIdleCopy();
  }
}

moreToggle.addEventListener("click", () => setMoreOpen(!moreOpen));
rootSelect.addEventListener("change", onRootOrTypeChange);
typeSelect.addEventListener("change", onRootOrTypeChange);

listenBtn.addEventListener("click", () => {
  if (engine.isRunning) {
    void stopListening();
  } else {
    void startListening();
  }
});

micSelect.addEventListener("change", () => {
  const id = micSelect.value;
  void (async () => {
    await stopListening();
    await startListening(id);
  })();
});

document.addEventListener("visibilitychange", () => {
  void wakeLock.reacquireIfNeeded();
});

registerAppWorker();
setupShare();
populatePickers();
renderChips();
syncControls();
renderIdleDiagram();
renderIdleCopy();

// Expose a read-only test hook for deterministic headless verification.
(window as unknown as {
  __chordChecker?: {
    showAnalysis: (a: ChordAnalysis) => void;
    selectChord: (id: string) => void;
    setMoreOpen: (open: boolean) => void;
  };
}).__chordChecker = {
  showAnalysis: (a: ChordAnalysis) => {
    lastAnalysis = a;
    renderAnalysis(a);
  },
  selectChord,
  setMoreOpen,
};
