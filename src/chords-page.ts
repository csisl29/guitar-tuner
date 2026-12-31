import "./style.css";
import { TunerEngine } from "./audio/engine";
import { ScreenWakeLock } from "./audio/wakelock";
import { INSTRUMENTS } from "./instruments";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";
import { CHORDS_BY_INSTRUMENT, getChord, type ChordInstrument, type ChordVoicing } from "./chords/catalog";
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

const instrumentAttr = document.body.dataset.chordInstrument === "ukulele" ? "ukulele" : "guitar";
const instrument: ChordInstrument = instrumentAttr;
const chords = CHORDS_BY_INSTRUMENT[instrument];

const chipRow = required<HTMLElement>("#chord-chips");
const diagramWrap = required<HTMLElement>("#chord-diagram");
const verdictBox = required<HTMLElement>("#chord-result");
const verdictHeadline = required<HTMLElement>("#chord-verdict");
const verdictTip = required<HTMLElement>("#chord-tip");
const tuneHint = required<HTMLElement>("#chord-tune-hint");
const listenBtn = required<HTMLButtonElement>("#listen-btn");
const micPicker = required<HTMLLabelElement>("#mic-picker");
const micSelect = required<HTMLSelectElement>("#mic-select");
const errorEl = required<HTMLElement>("#error");

const wakeLock = new ScreenWakeLock();
const defaultChord = chords[0]!;
let selectedChord: ChordVoicing =
  getChord(instrument, loadSavedChordId(instrument) ?? defaultChord.id) ?? defaultChord;
let starting = false;
let lastAnalysis: ChordAnalysis | null = null;

const engine = new TunerEngine({
  onReading: () => {
    // ChordChecker reads the raw microphone stream via getSpectrumTap().
  },
  onError: (message) => showError(message),
});
engine.setInstrument(instrument === "ukulele" ? INSTRUMENTS.ukulele : INSTRUMENTS["acoustic-guitar"]);

const listener = new ChordListener({
  getTap: () => engine.getSpectrumTap(),
  getTarget: () => selectedChord,
  onPhase: (phase) => renderPhase(phase),
  onResult: (analysis) => {
    lastAnalysis = analysis;
    renderAnalysis(analysis);
  },
});

function renderChips(): void {
  chipRow.innerHTML = "";
  for (const chord of chords) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chord-chip";
    btn.dataset.chord = chord.id;
    btn.textContent = chord.name;
    btn.setAttribute("aria-pressed", String(chord.id === selectedChord.id));
    btn.addEventListener("click", () => selectChord(chord.id));
    chipRow.append(btn);
  }
}

function selectChord(id: string): void {
  const next = getChord(instrument, id);
  if (!next) return;
  selectedChord = next;
  saveChordId(instrument, next.id);
  lastAnalysis = null;
  for (const btn of chipRow.querySelectorAll<HTMLButtonElement>('.chord-chip')) {
    btn.setAttribute("aria-pressed", String(btn.dataset.chord === next.id));
  }
  renderIdleDiagram();
  if (engine.isRunning) {
    listener.resetForStrum();
    renderPhase("waiting");
  } else {
    renderIdleCopy();
  }
}

function renderIdleDiagram(): void {
  diagramWrap.innerHTML = renderChordDiagramSvg(selectedChord);
}

function renderIdleCopy(): void {
  verdictBox.dataset.state = "idle";
  verdictHeadline.textContent = selectedChord.name + " chord";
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
renderChips();
renderIdleDiagram();
renderIdleCopy();

// Expose a read-only test hook for deterministic headless verification.
(window as unknown as { __chordChecker?: { showAnalysis: (a: ChordAnalysis) => void; selectChord: (id: string) => void } }).__chordChecker = {
  showAnalysis: (a: ChordAnalysis) => {
    lastAnalysis = a;
    renderAnalysis(a);
  },
  selectChord,
};
