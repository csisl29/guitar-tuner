import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { INSTRUMENTS } from "../src/instruments";
import {
  ANALYSIS_BUFFER_SIZE,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
} from "../src/pitch/detect";
import {
  DEFAULT_A4,
  IN_TUNE_CENTS,
  IN_TUNE_EXIT_CENTS,
  STANDARD_STRINGS,
  midiToFrequency,
} from "../src/pitch/notes";
import { GUITAR_FOLD_INDEXES } from "../src/instruments";
import {
  MAX_MELODY_MIDI,
  MAX_NOTE_SPACING_MS,
  MIN_MELODY_MIDI,
  MIN_NOTE_SPACING_MS,
  generateDailyPuzzle,
  generatePracticePuzzle,
  slotPreview,
} from "../src/daily/melody";
import { DAILY_LAUNCH_DATE, localDateKey, puzzleNumber } from "../src/daily/seed";
import { NoteSegmenter, segmentFrames, type PitchFrame } from "../src/daily/segment";
import {
  ACCURACY_WEIGHT,
  PITCH_CLASS_WEIGHT,
  RHYTHM_WEIGHT,
  averageScore,
  scoreRound,
} from "../src/daily/score";
import { formatShareCard } from "../src/daily/share";
import {
  DAILY_STORAGE_KEY,
  completeDaily,
  loadDailyState,
  saveRoundResult,
} from "../src/daily/storage";
import type { CapturedNote } from "../src/daily/segment";
import type { MelodyRound } from "../src/daily/melody";

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear() {
      data.clear();
    },
    getItem(key: string) {
      return data.get(key) ?? null;
    },
    key(index: number) {
      return [...data.keys()][index] ?? null;
    },
    removeItem(key: string) {
      data.delete(key);
    },
    setItem(key: string, value: string) {
      data.set(key, value);
    },
  };
}

function framesForNotes(
  notes: readonly { frequency: number; startMs: number; durationMs: number }[],
  options: { hopMs?: number; octaveShift?: number } = {},
): PitchFrame[] {
  const hopMs = options.hopMs ?? 20;
  const octaveShift = options.octaveShift ?? 0;
  const frames: PitchFrame[] = [];
  const last = notes[notes.length - 1]!;
  const endMs = last.startMs + last.durationMs + 160;
  for (let timeMs = 0; timeMs <= endMs; timeMs += hopMs) {
    const active = notes.find(
      (note) => timeMs >= note.startMs && timeMs < note.startMs + Math.min(note.durationMs - 80, 280),
    );
    frames.push({
      timeMs,
      frequency: active ? active.frequency * 2 ** octaveShift : null,
      rms: active ? 0.08 : 0.0008,
    });
  }
  return frames;
}

function capturedFromRound(round: MelodyRound, octaveShift = 0, cents = 0): CapturedNote[] {
  return round.notes.map((note) => {
    const frequency = midiToFrequency(note.midi + octaveShift * 12) * 2 ** (cents / 1200);
    return {
      pitchClass: note.pitchClass,
      name: note.name,
      midi: note.midi + octaveShift * 12,
      frequency,
      cents,
      onsetMs: note.startMs,
      durationMs: note.durationMs - 80,
    };
  });
}

describe("daily puzzle generation", () => {
  it("counts puzzle #1 on the launch date and stays deterministic", () => {
    expect(puzzleNumber(DAILY_LAUNCH_DATE)).toBe(1);
    expect(puzzleNumber("2026-12-23")).toBe(2);
    const first = generateDailyPuzzle("2026-12-22");
    const again = generateDailyPuzzle("2026-12-22");
    const next = generateDailyPuzzle("2026-12-23");
    expect(first).toEqual(again);
    expect(first.puzzleNumber).toBe(1);
    expect(next.puzzleNumber).toBe(2);
    expect(next.rounds[0]!.notes.map((note) => note.midi)).not.toEqual(
      first.rounds[0]!.notes.map((note) => note.midi),
    );
  });

  it("builds three musical rounds in the C3–G4 register with clear spacing", () => {
    const puzzle = generateDailyPuzzle("2026-12-22");
    expect(puzzle.rounds.map((round) => round.notes.length)).toEqual([4, 5, 6]);
    for (const round of puzzle.rounds) {
      expect(round.startName).toBe(round.notes[0]!.name);
      expect(slotPreview(round).startsWith(`${round.startName} · ?`)).toBe(true);
      for (const note of round.notes) {
        expect(note.midi).toBeGreaterThanOrEqual(MIN_MELODY_MIDI);
        expect(note.midi).toBeLessThanOrEqual(MAX_MELODY_MIDI);
        expect(note.durationMs).toBeGreaterThanOrEqual(MIN_NOTE_SPACING_MS);
        expect(note.durationMs).toBeLessThanOrEqual(MAX_NOTE_SPACING_MS);
      }
    }
  });

  it("keeps round 1 mostly stepwise and uses local calendar dates", () => {
    const puzzle = generateDailyPuzzle("2026-12-24");
    const midis = puzzle.rounds[0]!.notes.map((note) => note.midi);
    for (let i = 1; i < midis.length; i++) {
      expect(Math.abs(midis[i]! - midis[i - 1]!)).toBeLessThanOrEqual(5);
    }
    expect(localDateKey(new Date(2026, 11, 22))).toBe("2026-12-22");
  });

  it("lets practice puzzles vary without using the daily seed", () => {
    const daily = generateDailyPuzzle("2026-12-22");
    const practiceA = generatePracticePuzzle(1);
    const practiceB = generatePracticePuzzle(2);
    expect(practiceA.dateKey).toBe("practice");
    expect(practiceA.rounds[0]!.notes.map((note) => note.midi)).not.toEqual(
      practiceB.rounds[0]!.notes.map((note) => note.midi),
    );
    expect(practiceA.rounds[2]!.notes).toHaveLength(6);
    expect(daily.dateKey).toBe("2026-12-22");
  });
});

describe("note segmentation and octave-agnostic matching", () => {
  it("collapses a ringing note into one capture and ignores silence", () => {
    const a4 = midiToFrequency(69);
    const frames: PitchFrame[] = [];
    for (let t = 0; t <= 400; t += 20) {
      frames.push({ timeMs: t, frequency: a4, rms: 0.07 });
    }
    for (let t = 420; t <= 560; t += 20) {
      frames.push({ timeMs: t, frequency: null, rms: 0.0005 });
    }
    const notes = segmentFrames(frames);
    expect(notes).toHaveLength(1);
    expect(notes[0]!.name).toBe("A");
    expect(notes[0]!.pitchClass).toBe(9);
  });

  it("treats the same pitch class in another octave as the same note", () => {
    const puzzle = generateDailyPuzzle("2026-12-22");
    const round = puzzle.rounds[0]!;
    const heard = segmentFrames(framesForNotes(round.notes, { octaveShift: 1 }));
    expect(heard.map((note) => note.pitchClass)).toEqual(round.notes.map((note) => note.pitchClass));
    const score = scoreRound(round, heard);
    expect(score.pitchClassScore).toBe(PITCH_CLASS_WEIGHT);
    expect(score.grades.every((grade) => grade.grade !== "miss")).toBe(true);
  });

  it("starts a new note after a pitch-class change", () => {
    const segmenter = new NoteSegmenter();
    const c4 = midiToFrequency(60);
    const e4 = midiToFrequency(64);
    const frames: PitchFrame[] = [];
    for (let t = 0; t <= 200; t += 20) {
      frames.push({ timeMs: t, frequency: c4, rms: 0.08 });
    }
    for (let t = 220; t <= 420; t += 20) {
      frames.push({ timeMs: t, frequency: e4, rms: 0.08 });
    }
    for (const frame of frames) {
      segmenter.observe(frame);
    }
    segmenter.finish(520);
    expect(segmenter.captured.map((note) => note.name)).toEqual(["C", "E"]);
  });
});

describe("scoring weights and share card", () => {
  it("weights pitch class, accuracy, and rhythm at 70/15/15", () => {
    expect(PITCH_CLASS_WEIGHT).toBe(70);
    expect(ACCURACY_WEIGHT).toBe(15);
    expect(RHYTHM_WEIGHT).toBe(15);
    const round = generateDailyPuzzle("2026-12-22").rounds[0]!;
    const perfect = scoreRound(round, capturedFromRound(round));
    expect(perfect.pitchClassScore).toBe(70);
    expect(perfect.accuracyScore).toBeGreaterThan(14.5);
    expect(perfect.rhythmScore).toBeGreaterThan(14.5);
    expect(perfect.percent).toBeGreaterThanOrEqual(99);
    expect(perfect.emojiRow).toBe("🟩🟩🟩🟩");

    const octaveUp = scoreRound(round, capturedFromRound(round, 1));
    expect(octaveUp.pitchClassScore).toBe(70);

    const missed = scoreRound(round, []);
    expect(missed.percent).toBe(0);
    expect(missed.emojiRow).toBe("🟥🟥🟥🟥");
  });

  it("marks a right note with loose pitch as close rather than a miss", () => {
    const round = generateDailyPuzzle("2026-12-22").rounds[0]!;
    const sloppy = scoreRound(round, capturedFromRound(round, 0, 28));
    expect(sloppy.pitchClassScore).toBe(70);
    expect(sloppy.grades.every((grade) => grade.grade === "close")).toBe(true);
    expect(sloppy.emojiRow).toBe("🟨🟨🟨🟨");
    expect(averageScore([96, 88, 81])).toBe(88);
  });

  it("formats the share card exactly like the daily results", () => {
    const text = formatShareCard({
      puzzleNumber: 1,
      rounds: [
        { emojiRow: "🟩🟩🟩🟩", percent: 96 },
        { emojiRow: "🟩🟩🟨🟩🟩", percent: 88 },
        { emojiRow: "🟩🟩🟩🟥🟩🟩", percent: 81 },
      ],
      overall: 88,
    });
    expect(text).toBe(
      [
        "Ad-Free Tuner · Daily Ear #1",
        "R1 🟩🟩🟩🟩 96%",
        "R2 🟩🟩🟨🟩🟩 88%",
        "R3 🟩🟩🟩🟥🟩🟩 81%",
        "Overall: 88% · adfreetuner.com/daily",
      ].join("\n"),
    );
  });
});

describe("daily persistence and tuner safety", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: memoryStorage(),
    });
  });

  afterEach(() => {
    localStorage.removeItem(DAILY_STORAGE_KEY);
  });

  it("locks a daily round after the first attempt and tracks streak plus best score", () => {
    const dateKey = "2026-12-22";
    const round = generateDailyPuzzle(dateKey).rounds[0]!;
    const score = scoreRound(round, capturedFromRound(round));
    saveRoundResult(dateKey, 0, { captured: capturedFromRound(round), score });
    const again = saveRoundResult(dateKey, 0, {
      captured: [],
      score: scoreRound(round, []),
    });
    expect(again.rounds[0]!.score.percent).toBe(score.percent);
    const stats = completeDaily(dateKey, 88);
    expect(stats.streak).toBe(1);
    expect(stats.bestScore).toBe(88);
    expect(loadDailyState(dateKey).progress.rounds[0]!.score.percent).toBe(score.percent);
    const nextDay = completeDaily("2026-12-23", 91);
    expect(nextDay.streak).toBe(2);
    expect(nextDay.bestScore).toBe(91);
  });

  it("does not change acoustic guitar tuning defaults", () => {
    expect(STANDARD_STRINGS.map((guitarString) => guitarString.label)).toEqual([
      "E2",
      "A2",
      "D3",
      "G3",
      "B3",
      "E4",
    ]);
    expect(DEFAULT_A4).toBe(440);
    expect(IN_TUNE_CENTS).toBe(8);
    expect(IN_TUNE_EXIT_CENTS).toBe(10);
    expect([...GUITAR_FOLD_INDEXES]).toEqual([0, 1, 2]);
    expect(INSTRUMENTS["acoustic-guitar"].minFrequency).toBe(DEFAULT_MIN_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].maxFrequency).toBe(DEFAULT_MAX_FREQUENCY);
    expect(INSTRUMENTS["acoustic-guitar"].bufferSize).toBe(ANALYSIS_BUFFER_SIZE);
    expect(INSTRUMENTS["acoustic-guitar"].highpassHz).toBe(55);
    expect(INSTRUMENTS["acoustic-guitar"].lowpassHz).toBe(1200);
  });
});
