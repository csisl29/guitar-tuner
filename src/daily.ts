import "./style.css";
import { registerAppWorker } from "./pwa";
import { DailyListener } from "./daily/listen";
import {
  generateDailyPuzzle,
  generatePracticePuzzle,
  melodyDurationMs,
  type DailyPuzzle,
  type MelodyRound,
} from "./daily/melody";
import { averageScore, scoreRound, type RoundScore } from "./daily/score";
import { localDateKey } from "./daily/seed";
import { formatShareCard, shareScore } from "./daily/share";
import {
  allRoundsComplete,
  completeDaily,
  loadDailyState,
  saveRoundResult,
  type DailyProgress,
  type DailyStats,
} from "./daily/storage";
import { MelodyPlayer } from "./daily/synth";
import type { CapturedNote } from "./daily/segment";

type Mode = "daily" | "practice";

const dateKey = localDateKey();
let puzzle: DailyPuzzle = generateDailyPuzzle(dateKey);
let mode: Mode = "daily";
let roundIndex = 0;
let practiceRound = 0;
let progress: DailyProgress;
let stats: DailyStats;
let capturing = false;
let finishing = false;
let timeoutId = 0;

const player = new MelodyPlayer();
const listener = new DailyListener({
  onNote: (_note, notes) => {
    renderLiveSlots(notes);
    if (notes.length >= currentRound().notes.length) {
      void finishCapture();
    }
  },
  onError: (message) => showError(message),
});

const titleEl = required<HTMLElement>("#daily-title");
const subtitleEl = required<HTMLElement>("#daily-subtitle");
const modeToggle = required<HTMLButtonElement>("#mode-toggle");
const roundLabel = required<HTMLElement>("#round-label");
const startNoteEl = required<HTMLElement>("#start-note");
const slotsEl = required<HTMLElement>("#note-slots");
const promptEl = required<HTMLElement>("#daily-prompt");
const playBtn = required<HTMLButtonElement>("#play-btn");
const captureBtn = required<HTMLButtonElement>("#capture-btn");
const stopBtn = required<HTMLButtonElement>("#stop-btn");
const nextBtn = required<HTMLButtonElement>("#next-btn");
const resultEl = required<HTMLElement>("#round-result");
const summaryEl = required<HTMLElement>("#daily-summary");
const shareBtn = required<HTMLButtonElement>("#share-btn");
const practiceBtn = required<HTMLButtonElement>("#practice-btn");
const errorEl = required<HTMLElement>("#error");

registerAppWorker();
boot();

playBtn.addEventListener("click", () => {
  void playMelody();
});
captureBtn.addEventListener("click", () => {
  void startCapture();
});
stopBtn.addEventListener("click", () => {
  void finishCapture();
});
nextBtn.addEventListener("click", () => {
  advanceRound();
});
shareBtn.addEventListener("click", () => {
  void onShare();
});
practiceBtn.addEventListener("click", () => {
  enterPractice();
});
modeToggle.addEventListener("click", () => {
  if (mode === "daily") {
    enterPractice();
  } else {
    enterDaily();
  }
});

function boot(): void {
  const loaded = loadDailyState(dateKey);
  progress = loaded.progress;
  stats = loaded.stats;
  if (progress.completed) {
    mode = "daily";
    renderSummary();
    return;
  }
  const firstOpen = progress.rounds.findIndex((round) => round === null);
  roundIndex = firstOpen === -1 ? 2 : firstOpen;
  if (progress.rounds[roundIndex]) {
    renderLockedRound();
    return;
  }
  renderRound();
}

function currentRound(): MelodyRound {
  if (mode === "practice") {
    return puzzle.rounds[practiceRound]!;
  }
  return puzzle.rounds[roundIndex]!;
}

function renderRound(): void {
  hideError();
  summaryEl.hidden = true;
  resultEl.hidden = true;
  nextBtn.hidden = true;
  shareBtn.hidden = true;
  practiceBtn.hidden = true;
  stopBtn.hidden = true;
  captureBtn.hidden = false;
  playBtn.hidden = false;

  const round = currentRound();
  const number = mode === "practice" ? practiceRound + 1 : roundIndex + 1;
  titleEl.textContent = mode === "practice" ? "Free Practice" : `Daily Ear #${puzzle.puzzleNumber}`;
  subtitleEl.textContent =
    mode === "practice"
      ? "Unlimited random melodies. Practice scores stay off the daily streak."
      : "Hear the phrase, then play or sing it back. Any octave works.";
  modeToggle.hidden = false;
  modeToggle.textContent = mode === "practice" ? "Back to daily" : "Free Practice";
  roundLabel.textContent = `Round ${number} of 3 · ${round.notes.length} notes`;
  startNoteEl.textContent = `Starts on ${round.startName}`;
  promptEl.textContent = "Play the melody as often as you like, then tap Play Back.";
  renderSlots(round, [], false);
  captureBtn.disabled = false;
  playBtn.disabled = false;
  playBtn.textContent = "Play Melody";
}

function renderLockedRound(): void {
  const stored = progress.rounds[roundIndex];
  if (!stored) {
    renderRound();
    return;
  }
  renderRound();
  showRoundResult(stored.score, stored.captured, true);
}

function renderSlots(round: MelodyRound, captured: readonly CapturedNote[], revealed: boolean): void {
  slotsEl.replaceChildren(
    ...round.notes.map((note, index) => {
      const slot = document.createElement("span");
      slot.className = "note-slot";
      slot.dataset.index = String(index);
      if (revealed) {
        slot.textContent = note.name;
        slot.classList.add("revealed");
      } else if (index === 0) {
        slot.textContent = note.name;
      } else if (captured[index]) {
        slot.textContent = captured[index]!.name;
        slot.classList.add("heard");
      } else {
        slot.textContent = "?";
      }
      return slot;
    }),
  );
}

function renderLiveSlots(captured: readonly CapturedNote[]): void {
  renderSlots(currentRound(), captured, false);
  promptEl.textContent = `Heard ${captured.length} of ${currentRound().notes.length} notes`;
}

async function playMelody(): Promise<void> {
  hideError();
  if (capturing) {
    return;
  }
  playBtn.disabled = true;
  captureBtn.disabled = true;
  const round = currentRound();
  promptEl.textContent = "Listen…";
  try {
    await player.play(round.notes, (index) => {
      const slot = slotsEl.querySelector<HTMLElement>(`[data-index="${index}"]`);
      slotsEl.querySelectorAll(".note-slot").forEach((node) => node.classList.remove("pulse"));
      slot?.classList.add("pulse");
    });
    promptEl.textContent = "Now tap Play Back and play or sing the phrase.";
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not play the melody.";
    showError(message);
  } finally {
    slotsEl.querySelectorAll(".note-slot").forEach((node) => node.classList.remove("pulse"));
    playBtn.disabled = false;
    captureBtn.disabled = false;
    playBtn.textContent = "Replay";
  }
}

async function startCapture(): Promise<void> {
  hideError();
  if (capturing || finishing) {
    return;
  }
  if (mode === "daily" && progress.rounds[roundIndex]) {
    return;
  }
  player.stop();
  capturing = true;
  finishing = false;
  captureBtn.hidden = true;
  playBtn.hidden = true;
  stopBtn.hidden = false;
  promptEl.textContent = "Listening… play or sing the notes in order.";
  renderSlots(currentRound(), [], false);
  try {
    await listener.start();
    const timeoutMs = Math.max(12_000, melodyDurationMs(currentRound()) * 3 + 8_000);
    timeoutId = window.setTimeout(() => {
      void finishCapture();
    }, timeoutMs);
  } catch (error) {
    capturing = false;
    captureBtn.hidden = false;
    playBtn.hidden = false;
    stopBtn.hidden = true;
    promptEl.textContent = "Play the melody as often as you like, then tap Play Back.";
    const message = error instanceof Error ? error.message : "Could not start the microphone.";
    showError(message);
  }
}

async function finishCapture(): Promise<void> {
  if (!capturing || finishing) {
    return;
  }
  finishing = true;
  capturing = false;
  window.clearTimeout(timeoutId);
  const captured = listener.stop();
  stopBtn.hidden = true;
  const score = scoreRound(currentRound(), captured);

  if (mode === "daily") {
    progress = saveRoundResult(dateKey, roundIndex, { captured, score });
  }

  showRoundResult(score, captured, mode === "daily");
  finishing = false;
}

function showRoundResult(score: RoundScore, captured: readonly CapturedNote[], locked: boolean): void {
  const round = currentRound();
  resultEl.hidden = false;
  playBtn.hidden = true;
  captureBtn.hidden = true;
  stopBtn.hidden = true;
  renderSlots(round, captured, true);
  const played = captured.map((note) => note.name).join(" · ") || "—";
  const target = round.notes.map((note) => note.name).join(" · ");
  resultEl.innerHTML = `
    <p class="round-score">${score.percent}%</p>
    <p class="emoji-row" aria-label="Per-note result">${score.emojiRow}</p>
    <p class="note-compare">You played ${played}</p>
    <p class="note-compare">Target ${target}</p>
    ${locked ? '<p class="lock-note">This daily round is locked in.</p>' : ""}
  `;
  promptEl.textContent = "Round scored.";

  const lastDaily = mode === "daily" && roundIndex === 2;
  const lastPractice = mode === "practice" && practiceRound === 2;
  if (mode === "daily" && allRoundsComplete(progress)) {
    const percents = progress.rounds.map((item) => item!.score.percent);
    const overall = averageScore(percents);
    stats = completeDaily(dateKey, overall);
    progress = loadDailyState(dateKey).progress;
    nextBtn.hidden = true;
    renderSummary();
    return;
  }

  nextBtn.hidden = false;
  nextBtn.textContent = lastDaily || lastPractice ? "See results" : "Next round";
}

function advanceRound(): void {
  if (mode === "practice") {
    if (practiceRound >= 2) {
      puzzle = generatePracticePuzzle();
      practiceRound = 0;
      playBtn.textContent = "Play Melody";
      renderRound();
      return;
    }
    practiceRound += 1;
    playBtn.textContent = "Play Melody";
    renderRound();
    return;
  }

  if (roundIndex >= 2) {
    renderSummary();
    return;
  }
  roundIndex += 1;
  playBtn.textContent = "Play Melody";
  if (progress.rounds[roundIndex]) {
    renderLockedRound();
    return;
  }
  renderRound();
}

function renderSummary(): void {
  const daily = loadDailyState(dateKey);
  progress = daily.progress;
  stats = daily.stats;
  const scores = progress.rounds.map((round) => round?.score).filter((score): score is RoundScore => Boolean(score));
  if (scores.length < 3) {
    renderRound();
    return;
  }
  const overall = progress.overall ?? averageScore(scores.map((score) => score.percent));
  summaryEl.hidden = false;
  resultEl.hidden = true;
  nextBtn.hidden = true;
  playBtn.hidden = true;
  captureBtn.hidden = true;
  stopBtn.hidden = true;
  shareBtn.hidden = false;
  practiceBtn.hidden = false;
  modeToggle.hidden = false;
  modeToggle.textContent = "Free Practice";
  titleEl.textContent = `Daily Ear #${puzzle.puzzleNumber}`;
  subtitleEl.textContent = "Come back tomorrow for a new phrase.";
  roundLabel.textContent = "Today's result";
  startNoteEl.textContent = "";
  slotsEl.replaceChildren();
  promptEl.textContent = "";
  summaryEl.innerHTML = `
    <p class="overall-score">${overall}%</p>
    <p class="emoji-row">R1 ${scores[0]!.emojiRow} ${scores[0]!.percent}%</p>
    <p class="emoji-row">R2 ${scores[1]!.emojiRow} ${scores[1]!.percent}%</p>
    <p class="emoji-row">R3 ${scores[2]!.emojiRow} ${scores[2]!.percent}%</p>
    <p class="stat-line">Streak: ${stats.streak} · Best: ${stats.bestScore}%</p>
  `;
}

async function onShare(): Promise<void> {
  const scores = progress.rounds.map((round) => round?.score).filter((score): score is RoundScore => Boolean(score));
  if (scores.length < 3) {
    return;
  }
  const overall = progress.overall ?? averageScore(scores.map((score) => score.percent));
  const text = formatShareCard({
    puzzleNumber: puzzle.puzzleNumber,
    rounds: scores,
    overall,
  });
  const result = await shareScore(text);
  if (result === "copied") {
    shareBtn.textContent = "Copied!";
    window.setTimeout(() => {
      shareBtn.textContent = "Share Score";
    }, 1600);
  }
}

function enterPractice(): void {
  mode = "practice";
  puzzle = generatePracticePuzzle();
  practiceRound = 0;
  playBtn.textContent = "Play Melody";
  renderRound();
}

function enterDaily(): void {
  mode = "daily";
  puzzle = generateDailyPuzzle(dateKey);
  playBtn.textContent = "Play Melody";
  if (progress.completed) {
    renderSummary();
    return;
  }
  boot();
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
