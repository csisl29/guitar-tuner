import type { CapturedNote } from "./segment";
import type { MelodyNote, MelodyRound } from "./melody";

export const PITCH_CLASS_WEIGHT = 70;
export const ACCURACY_WEIGHT = 15;
export const RHYTHM_WEIGHT = 15;
export const CLEAN_CENTS = 18;
export const CLEAN_TIMING_RATIO = 0.28;

export type NoteGrade = "clean" | "close" | "miss";

export interface GradedNote {
  expectedName: string;
  playedName: string | null;
  grade: NoteGrade;
  emoji: "🟩" | "🟨" | "🟥";
  cents: number | null;
}

export interface RoundScore {
  percent: number;
  pitchClassScore: number;
  accuracyScore: number;
  rhythmScore: number;
  grades: GradedNote[];
  emojiRow: string;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function intervals(onsets: readonly number[]): number[] {
  const gaps: number[] = [];
  for (let i = 1; i < onsets.length; i++) {
    gaps.push(Math.max(1, onsets[i]! - onsets[i - 1]!));
  }
  return gaps;
}

function ratios(values: readonly number[]): number[] {
  if (values.length === 0) {
    return [];
  }
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  if (mean <= 0) {
    return values.map(() => 1);
  }
  return values.map((value) => value / mean);
}

export function rhythmConsistency(
  expected: readonly MelodyNote[],
  captured: readonly CapturedNote[],
): number {
  const expectedGaps = intervals(expected.map((note) => note.startMs));
  const capturedGaps = intervals(captured.map((note) => note.onsetMs));
  const count = Math.min(expectedGaps.length, capturedGaps.length);
  if (count === 0) {
    return captured.length >= expected.length && expected.length <= 1 ? 1 : 0;
  }
  const expectedRatios = ratios(expectedGaps.slice(0, count));
  const capturedRatios = ratios(capturedGaps.slice(0, count));
  let error = 0;
  for (let i = 0; i < count; i++) {
    const target = Math.max(expectedRatios[i]!, 0.25);
    error += Math.abs(capturedRatios[i]! - expectedRatios[i]!) / target;
  }
  const coverage = count / Math.max(expectedGaps.length, 1);
  return clamp01((1 - error / count) * coverage);
}

function accuracyCloseness(cents: number): number {
  return clamp01(1 - Math.abs(cents) / 50);
}

function timingClose(
  expected: readonly MelodyNote[],
  captured: readonly CapturedNote[],
  index: number,
): boolean {
  if (index === 0) {
    return true;
  }
  if (!captured[index] || !captured[index - 1] || !expected[index] || !expected[index - 1]) {
    return false;
  }
  const expectedGap = Math.max(1, expected[index]!.startMs - expected[index - 1]!.startMs);
  const capturedGap = Math.max(1, captured[index]!.onsetMs - captured[index - 1]!.onsetMs);
  const expectedMean =
    expected.length > 1
      ? (expected[expected.length - 1]!.startMs - expected[0]!.startMs) / (expected.length - 1)
      : expectedGap;
  const capturedMean =
    captured.length > 1
      ? (captured[captured.length - 1]!.onsetMs - captured[0]!.onsetMs) / (captured.length - 1)
      : capturedGap;
  const expectedRatio = expectedGap / Math.max(expectedMean, 1);
  const capturedRatio = capturedGap / Math.max(capturedMean, 1);
  return Math.abs(capturedRatio - expectedRatio) / Math.max(expectedRatio, 0.25) <= CLEAN_TIMING_RATIO;
}

function gradeEmoji(grade: NoteGrade): GradedNote["emoji"] {
  if (grade === "clean") {
    return "🟩";
  }
  if (grade === "close") {
    return "🟨";
  }
  return "🟥";
}

export function scoreRound(round: MelodyRound, captured: readonly CapturedNote[]): RoundScore {
  const expected = round.notes;
  const expectedClasses = new Set(expected.map((note) => note.pitchClass));
  const grades: GradedNote[] = [];
  let hits = 0;
  let accuracySum = 0;
  let accuracyCount = 0;

  for (let i = 0; i < expected.length; i++) {
    const target = expected[i]!;
    const played = captured[i];
    if (played && played.pitchClass === target.pitchClass) {
      hits += 1;
      accuracySum += accuracyCloseness(played.cents);
      accuracyCount += 1;
      const pitchOk = Math.abs(played.cents) <= CLEAN_CENTS;
      const timeOk = timingClose(expected, captured, i);
      const grade: NoteGrade = pitchOk && timeOk ? "clean" : "close";
      grades.push({
        expectedName: target.name,
        playedName: played.name,
        grade,
        emoji: gradeEmoji(grade),
        cents: played.cents,
      });
      continue;
    }

    const wrongPosition =
      Boolean(played) && expectedClasses.has(played!.pitchClass) && played!.pitchClass !== target.pitchClass;
    const grade: NoteGrade = wrongPosition ? "close" : "miss";
    grades.push({
      expectedName: target.name,
      playedName: played?.name ?? null,
      grade,
      emoji: gradeEmoji(grade),
      cents: played?.cents ?? null,
    });
  }

  const pitchClassScore = expected.length === 0 ? 0 : (PITCH_CLASS_WEIGHT * hits) / expected.length;
  const accuracyScore = accuracyCount === 0 ? 0 : (ACCURACY_WEIGHT * accuracySum) / accuracyCount;
  const rhythmScore = RHYTHM_WEIGHT * rhythmConsistency(expected, captured);
  const percent = Math.round(pitchClassScore + accuracyScore + rhythmScore);

  return {
    percent: Math.max(0, Math.min(100, percent)),
    pitchClassScore,
    accuracyScore,
    rhythmScore,
    grades,
    emojiRow: grades.map((grade) => grade.emoji).join(""),
  };
}

export function averageScore(percents: readonly number[]): number {
  if (percents.length === 0) {
    return 0;
  }
  return Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length);
}
