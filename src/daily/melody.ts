import { NOTE_NAMES, midiToFrequency } from "../pitch/notes";
import {
  dailySeed,
  hashString,
  localDateKey,
  mulberry32,
  pickItem,
  puzzleNumber,
  randInt,
} from "./seed";

export const MIN_MELODY_MIDI = 48; // C3
export const MAX_MELODY_MIDI = 67; // G4
export const MIN_NOTE_SPACING_MS = 450;
export const MAX_NOTE_SPACING_MS = 650;
export const ROUND_NOTE_COUNTS = [4, 5, 6] as const;

export interface MelodyNote {
  midi: number;
  name: string;
  pitchClass: number;
  frequency: number;
  startMs: number;
  durationMs: number;
}

export interface MelodyRound {
  round: 1 | 2 | 3;
  notes: MelodyNote[];
  startName: string;
}

export interface DailyPuzzle {
  dateKey: string;
  puzzleNumber: number;
  seed: number;
  rounds: [MelodyRound, MelodyRound, MelodyRound];
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11] as const;
const NATURAL_MINOR = [0, 2, 3, 5, 7, 8, 10] as const;
const MAJOR_PENTATONIC = [0, 2, 4, 7, 9] as const;
const MINOR_PENTATONIC = [0, 3, 5, 7, 10] as const;

const SCALE_CHOICES = [
  { id: "major", intervals: MAJOR },
  { id: "minor", intervals: NATURAL_MINOR },
  { id: "major-pentatonic", intervals: MAJOR_PENTATONIC },
  { id: "minor-pentatonic", intervals: MINOR_PENTATONIC },
] as const;

const ROOT_PITCH_CLASSES = [0, 2, 4, 5, 7, 9] as const; // C D E F G A

interface ScaleContext {
  notes: number[];
  tonicIndexes: number[];
  fifthIndexes: number[];
}

export function pitchClassOf(midi: number): number {
  return ((midi % 12) + 12) % 12;
}

export function noteNameOf(midi: number): string {
  return NOTE_NAMES[pitchClassOf(midi)]!;
}

function scaleNotes(rootPc: number, intervals: readonly number[]): number[] {
  const notes: number[] = [];
  for (let midi = MIN_MELODY_MIDI; midi <= MAX_MELODY_MIDI; midi++) {
    const pc = pitchClassOf(midi);
    const degree = ((pc - rootPc) % 12 + 12) % 12;
    if (intervals.includes(degree)) {
      notes.push(midi);
    }
  }
  return notes;
}

function buildScale(rng: () => number): ScaleContext {
  const rootPc = pickItem(rng, ROOT_PITCH_CLASSES);
  const scale = pickItem(rng, SCALE_CHOICES);
  const notes = scaleNotes(rootPc, scale.intervals);
  const tonicIndexes = notes
    .map((midi, index) => (pitchClassOf(midi) === rootPc ? index : -1))
    .filter((index) => index >= 0);
  const fifthPc = (rootPc + 7) % 12;
  const fifthIndexes = notes
    .map((midi, index) => (pitchClassOf(midi) === fifthPc ? index : -1))
    .filter((index) => index >= 0);
  return { notes, tonicIndexes, fifthIndexes };
}

function clampIndex(index: number, length: number): number {
  return Math.max(0, Math.min(length - 1, index));
}

function resolveEnding(scale: ScaleContext, rng: () => number): number {
  const preferTonic = rng() < 0.7;
  const pool = preferTonic && scale.tonicIndexes.length > 0 ? scale.tonicIndexes : scale.fifthIndexes;
  const fallback = scale.tonicIndexes[0] ?? Math.floor(scale.notes.length / 2);
  if (pool.length === 0) {
    return fallback;
  }
  return pickItem(rng, pool);
}

function walkRound(
  rng: () => number,
  scale: ScaleContext,
  length: number,
  maxStep: number,
  preferStep: boolean,
): number[] {
  const mid = Math.floor(scale.notes.length / 2);
  let index = clampIndex(mid + randInt(rng, -2, 2), scale.notes.length);
  const indexes = [index];

  for (let i = 1; i < length - 1; i++) {
    const stepChoices: number[] = [];
    const limit = preferStep ? Math.min(2, maxStep) : maxStep;
    for (let step = -limit; step <= limit; step++) {
      if (step === 0 && preferStep) {
        continue;
      }
      if (preferStep && Math.abs(step) > 2) {
        continue;
      }
      const next = index + step;
      if (next >= 0 && next < scale.notes.length) {
        stepChoices.push(step);
      }
    }
    if (stepChoices.length === 0) {
      stepChoices.push(index > 0 ? -1 : 1);
    }
    let step = pickItem(rng, stepChoices);
    if (!preferStep && Math.abs(step) <= 1 && rng() < 0.45) {
      const leap = pickItem(
        rng,
        stepChoices.filter((value) => Math.abs(value) >= 2),
      );
      if (leap !== undefined) {
        step = leap;
      }
    }
    index = clampIndex(index + step, scale.notes.length);
    indexes.push(index);
  }

  const ending = resolveEnding(scale, rng);
  const lastBody = indexes[indexes.length - 1]!;
  if (ending === lastBody) {
    const neighbor = ending > 0 ? ending - 1 : ending + 1;
    indexes[indexes.length - 1] = clampIndex(neighbor, scale.notes.length);
  }
  indexes.push(ending);
  return indexes;
}

function spacingForRound(rng: () => number, round: 1 | 2 | 3, count: number): number[] {
  const spacings: number[] = [];
  for (let i = 0; i < count; i++) {
    if (round === 1) {
      spacings.push(randInt(rng, 520, 580));
    } else if (round === 2) {
      spacings.push(rng() < 0.35 ? randInt(rng, 450, 500) : randInt(rng, 540, 650));
    } else {
      const roll = rng();
      if (roll < 0.33) {
        spacings.push(randInt(rng, 450, 500));
      } else if (roll < 0.66) {
        spacings.push(randInt(rng, 510, 580));
      } else {
        spacings.push(randInt(rng, 590, 650));
      }
    }
  }
  return spacings;
}

function notesFromIndexes(
  scale: ScaleContext,
  indexes: readonly number[],
  spacings: readonly number[],
): MelodyNote[] {
  const notes: MelodyNote[] = [];
  let startMs = 0;
  for (let i = 0; i < indexes.length; i++) {
    const midi = scale.notes[indexes[i]!]!;
    const durationMs = spacings[i]!;
    notes.push({
      midi,
      name: noteNameOf(midi),
      pitchClass: pitchClassOf(midi),
      frequency: midiToFrequency(midi),
      startMs,
      durationMs,
    });
    startMs += durationMs;
  }
  return notes;
}

function generateRound(rng: () => number, round: 1 | 2 | 3): MelodyRound {
  const scale = buildScale(rng);
  const count = ROUND_NOTE_COUNTS[round - 1]!;
  const maxStep = round === 1 ? 2 : round === 2 ? 4 : 6;
  const indexes = walkRound(rng, scale, count, maxStep, round === 1);
  const spacings = spacingForRound(rng, round, count);
  const notes = notesFromIndexes(scale, indexes, spacings);
  return {
    round,
    notes,
    startName: notes[0]!.name,
  };
}

export function generatePuzzleFromSeed(seed: number, dateKey: string, number: number): DailyPuzzle {
  const rng = mulberry32(seed);
  return {
    dateKey,
    puzzleNumber: number,
    seed,
    rounds: [generateRound(rng, 1), generateRound(rng, 2), generateRound(rng, 3)],
  };
}

export function generateDailyPuzzle(date: Date | string = new Date()): DailyPuzzle {
  const dateKey = typeof date === "string" ? date : localDateKey(date);
  return generatePuzzleFromSeed(dailySeed(dateKey), dateKey, puzzleNumber(dateKey));
}

export function generatePracticePuzzle(seed: number = Date.now()): DailyPuzzle {
  const mixed = hashString(`practice:${seed}`);
  return generatePuzzleFromSeed(mixed, "practice", 0);
}

export function melodyDurationMs(round: MelodyRound): number {
  const last = round.notes[round.notes.length - 1];
  if (!last) {
    return 0;
  }
  return last.startMs + last.durationMs;
}

export function slotPreview(round: MelodyRound): string {
  return round.notes.map((note, index) => (index === 0 ? note.name : "?")).join(" · ");
}
