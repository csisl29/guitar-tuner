export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export interface GuitarString {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard acoustic/classical guitar tuning, low to high. */
export const STANDARD_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "E", octave: 2, midi: 40, label: "E2", spoken: "6th string", casual: "6 · Thick E" },
  { number: 5, name: "A", octave: 2, midi: 45, label: "A2", spoken: "5th string", casual: "5 · A" },
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th string", casual: "4 · D" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd string", casual: "2 · B" },
  { number: 1, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st string", casual: "1 · Thin e" },
];

export interface UkuleleString {
  number: 1 | 2 | 3 | 4;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard guitalele tuning, low to high: A2 D3 G3 C4 E4 A4 (standard guitar pitched up a fourth). */
export const GUITALELE_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "A", octave: 2, midi: 45, label: "A2", spoken: "6th string", casual: "6 · Thick A" },
  { number: 5, name: "D", octave: 3, midi: 50, label: "D3", spoken: "5th string", casual: "5 · D" },
  { number: 4, name: "G", octave: 3, midi: 55, label: "G3", spoken: "4th string", casual: "4 · G" },
  { number: 3, name: "C", octave: 4, midi: 60, label: "C4", spoken: "3rd string", casual: "3 · C" },
  { number: 2, name: "E", octave: 4, midi: 64, label: "E4", spoken: "2nd string", casual: "2 · E" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · Thin a" },
];

/** Standard re-entrant ukulele tuning, string 4 to string 1. */
export const UKULELE_STRINGS: readonly UkuleleString[] = [
  { number: 4, name: "G", octave: 4, midi: 67, label: "G4", spoken: "4th string", casual: "4 · G" },
  { number: 3, name: "C", octave: 4, midi: 60, label: "C4", spoken: "3rd string", casual: "3 · C" },
  { number: 2, name: "E", octave: 4, midi: 64, label: "E4", spoken: "2nd string", casual: "2 · E" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · A" },
];

export interface BassString {
  number: 1 | 2 | 3 | 4 | 5;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard 4-string bass tuning, low to high. */
export const BASS_STRINGS: readonly BassString[] = [
  { number: 4, name: "E", octave: 1, midi: 28, label: "E1", spoken: "4th string", casual: "4 · E" },
  { number: 3, name: "A", octave: 1, midi: 33, label: "A1", spoken: "3rd string", casual: "3 · A" },
  { number: 2, name: "D", octave: 2, midi: 38, label: "D2", spoken: "2nd string", casual: "2 · D" },
  { number: 1, name: "G", octave: 2, midi: 43, label: "G2", spoken: "1st string", casual: "1 · G" },
];

/**
 * 12-string guitar courses, low to high. Same fundamentals as standard guitar:
 * courses 6–3 are octave-paired and courses 2–1 are unison.
 */
export const TWELVE_STRING_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "E", octave: 2, midi: 40, label: "E2", spoken: "6th course", casual: "6 · E / e" },
  { number: 5, name: "A", octave: 2, midi: 45, label: "A2", spoken: "5th course", casual: "5 · A / a" },
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th course", casual: "4 · D / d" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd course", casual: "3 · G / g" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd course", casual: "2 · B" },
  { number: 1, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st course", casual: "1 · E" },
];

/** 7-string guitar, low to high: B1 E2 A2 D3 G3 B3 E4. */
export const SEVEN_STRING_STRINGS: readonly GuitarString[] = [
  { number: 7, name: "B", octave: 1, midi: 35, label: "B1", spoken: "7th string", casual: "7 · B" },
  { number: 6, name: "E", octave: 2, midi: 40, label: "E2", spoken: "6th string", casual: "6 · E" },
  { number: 5, name: "A", octave: 2, midi: 45, label: "A2", spoken: "5th string", casual: "5 · A" },
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th string", casual: "4 · D" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd string", casual: "2 · B" },
  { number: 1, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st string", casual: "1 · E" },
];

/** Baritone guitar, low to high: B1 E2 A2 D3 F#3 B3. */
export const BARITONE_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "B", octave: 1, midi: 35, label: "B1", spoken: "6th string", casual: "6 · B" },
  { number: 5, name: "E", octave: 2, midi: 40, label: "E2", spoken: "5th string", casual: "5 · E" },
  { number: 4, name: "A", octave: 2, midi: 45, label: "A2", spoken: "4th string", casual: "4 · A" },
  { number: 3, name: "D", octave: 3, midi: 50, label: "D3", spoken: "3rd string", casual: "3 · D" },
  { number: 2, name: "F#", octave: 3, midi: 54, label: "F#3", spoken: "2nd string", casual: "2 · F#" },
  { number: 1, name: "B", octave: 3, midi: 59, label: "B3", spoken: "1st string", casual: "1 · B" },
];

/** Standard 5-string bass tuning, low to high: B0 E1 A1 D2 G2. */
export const FIVE_STRING_BASS_STRINGS: readonly BassString[] = [
  { number: 5, name: "B", octave: 0, midi: 23, label: "B0", spoken: "5th string", casual: "5 · B" },
  { number: 4, name: "E", octave: 1, midi: 28, label: "E1", spoken: "4th string", casual: "4 · E" },
  { number: 3, name: "A", octave: 1, midi: 33, label: "A1", spoken: "3rd string", casual: "3 · A" },
  { number: 2, name: "D", octave: 2, midi: 38, label: "D2", spoken: "2nd string", casual: "2 · D" },
  { number: 1, name: "G", octave: 2, midi: 43, label: "G2", spoken: "1st string", casual: "1 · G" },
];

export interface BowedString {
  number: 1 | 2 | 3 | 4;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Violin, low to high: G3 D4 A4 E5. */
export const VIOLIN_STRINGS: readonly BowedString[] = [
  { number: 4, name: "G", octave: 3, midi: 55, label: "G3", spoken: "4th string", casual: "4 · G" },
  { number: 3, name: "D", octave: 4, midi: 62, label: "D4", spoken: "3rd string", casual: "3 · D" },
  { number: 2, name: "A", octave: 4, midi: 69, label: "A4", spoken: "2nd string", casual: "2 · A" },
  { number: 1, name: "E", octave: 5, midi: 76, label: "E5", spoken: "1st string", casual: "1 · E" },
];

/** Viola, low to high: C3 G3 D4 A4. */
export const VIOLA_STRINGS: readonly BowedString[] = [
  { number: 4, name: "C", octave: 3, midi: 48, label: "C3", spoken: "4th string", casual: "4 · C" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "D", octave: 4, midi: 62, label: "D4", spoken: "2nd string", casual: "2 · D" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · A" },
];

/** Cello, low to high: C2 G2 D3 A3. */
export const CELLO_STRINGS: readonly BowedString[] = [
  { number: 4, name: "C", octave: 2, midi: 36, label: "C2", spoken: "4th string", casual: "4 · C" },
  { number: 3, name: "G", octave: 2, midi: 43, label: "G2", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "D", octave: 3, midi: 50, label: "D3", spoken: "2nd string", casual: "2 · D" },
  { number: 1, name: "A", octave: 3, midi: 57, label: "A3", spoken: "1st string", casual: "1 · A" },
];

export interface FolkString {
  number: 1 | 2 | 3 | 4 | 5;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Mandolin courses, low to high: G3 D4 A4 E5. */
export const MANDOLIN_STRINGS: readonly FolkString[] = [
  { number: 4, name: "G", octave: 3, midi: 55, label: "G3", spoken: "4th course", casual: "4 · G" },
  { number: 3, name: "D", octave: 4, midi: 62, label: "D4", spoken: "3rd course", casual: "3 · D" },
  { number: 2, name: "A", octave: 4, midi: 69, label: "A4", spoken: "2nd course", casual: "2 · A" },
  { number: 1, name: "E", octave: 5, midi: 76, label: "E5", spoken: "1st course", casual: "1 · E" },
];

/** 5-string banjo open G, string 5 to string 1: G4 D3 G3 B3 D4. */
export const BANJO_STRINGS: readonly FolkString[] = [
  { number: 5, name: "G", octave: 4, midi: 67, label: "G4", spoken: "5th string", casual: "5 · g" },
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th string", casual: "4 · D" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd string", casual: "2 · B" },
  { number: 1, name: "D", octave: 4, midi: 62, label: "D4", spoken: "1st string", casual: "1 · D" },
];

/** Tenor banjo, low to high: C3 G3 D4 A4. */
export const TENOR_BANJO_STRINGS: readonly FolkString[] = [
  { number: 4, name: "C", octave: 3, midi: 48, label: "C3", spoken: "4th string", casual: "4 · C" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "D", octave: 4, midi: 62, label: "D4", spoken: "2nd string", casual: "2 · D" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · A" },
];

/** Irish bouzouki courses, low to high: G2 D3 A3 D4. */
export const BOUZOUKI_STRINGS: readonly FolkString[] = [
  { number: 4, name: "G", octave: 2, midi: 43, label: "G2", spoken: "4th course", casual: "4 · G" },
  { number: 3, name: "D", octave: 3, midi: 50, label: "D3", spoken: "3rd course", casual: "3 · D" },
  { number: 2, name: "A", octave: 3, midi: 57, label: "A3", spoken: "2nd course", casual: "2 · A" },
  { number: 1, name: "D", octave: 4, midi: 62, label: "D4", spoken: "1st course", casual: "1 · D" },
];

export interface KalimbaTine {
  number: number;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
  side: "center" | "left" | "right";
  jianpu: string;
}

/**
 * Standard 17-key C major kalimba (Hugh Tracey layout), ordered by pitch
 * (center outward, alternating left/right):
 *   index 0 = C4 (center, longest tine)
 *   odd indexes = left side going outward (D4, F4, A4, C5, E5, G5, B5, D6)
 *   even indexes > 0 = right side going outward (E4, G4, B4, D5, F5, A5, C6, E6)
 *
 * Physical left-to-right visual order:
 *   D6 B5 G5 E5 C5 A4 F4 D4 [C4] E4 G4 B4 D5 F5 A5 C6 E6
 */
export const KALIMBA_STRINGS: readonly KalimbaTine[] = [
  { number: 1, name: "C", octave: 4, midi: 60, label: "C4", spoken: "center tine", casual: "Center · C4 (1)", side: "center", jianpu: "1" },
  { number: 2, name: "D", octave: 4, midi: 62, label: "D4", spoken: "1st left tine", casual: "L1 · D4 (2)", side: "left", jianpu: "2" },
  { number: 3, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st right tine", casual: "R1 · E4 (3)", side: "right", jianpu: "3" },
  { number: 4, name: "F", octave: 4, midi: 65, label: "F4", spoken: "2nd left tine", casual: "L2 · F4 (4)", side: "left", jianpu: "4" },
  { number: 5, name: "G", octave: 4, midi: 67, label: "G4", spoken: "2nd right tine", casual: "R2 · G4 (5)", side: "right", jianpu: "5" },
  { number: 6, name: "A", octave: 4, midi: 69, label: "A4", spoken: "3rd left tine", casual: "L3 · A4 (6)", side: "left", jianpu: "6" },
  { number: 7, name: "B", octave: 4, midi: 71, label: "B4", spoken: "3rd right tine", casual: "R3 · B4 (7)", side: "right", jianpu: "7" },
  { number: 8, name: "C", octave: 5, midi: 72, label: "C5", spoken: "4th left tine", casual: "L4 · C5 (1°)", side: "left", jianpu: "1°" },
  { number: 9, name: "D", octave: 5, midi: 74, label: "D5", spoken: "4th right tine", casual: "R4 · D5 (2°)", side: "right", jianpu: "2°" },
  { number: 10, name: "E", octave: 5, midi: 76, label: "E5", spoken: "5th left tine", casual: "L5 · E5 (3°)", side: "left", jianpu: "3°" },
  { number: 11, name: "F", octave: 5, midi: 77, label: "F5", spoken: "5th right tine", casual: "R5 · F5 (4°)", side: "right", jianpu: "4°" },
  { number: 12, name: "G", octave: 5, midi: 79, label: "G5", spoken: "6th left tine", casual: "L6 · G5 (5°)", side: "left", jianpu: "5°" },
  { number: 13, name: "A", octave: 5, midi: 81, label: "A5", spoken: "6th right tine", casual: "R6 · A5 (6°)", side: "right", jianpu: "6°" },
  { number: 14, name: "B", octave: 5, midi: 83, label: "B5", spoken: "7th left tine", casual: "L7 · B5 (7°)", side: "left", jianpu: "7°" },
  { number: 15, name: "C", octave: 6, midi: 84, label: "C6", spoken: "7th right tine", casual: "R7 · C6 (1°°)", side: "right", jianpu: "1°°" },
  { number: 16, name: "D", octave: 6, midi: 86, label: "D6", spoken: "8th left tine", casual: "L8 · D6 (2°°)", side: "left", jianpu: "2°°" },
  { number: 17, name: "E", octave: 6, midi: 88, label: "E6", spoken: "8th right tine", casual: "R8 · E6 (3°°)", side: "right", jianpu: "3°°" },
];

export type TunerString = GuitarString | UkuleleString | BassString | BowedString | FolkString | KalimbaTine;

export const DEFAULT_A4 = 440;
export const IN_TUNE_CENTS = 8;
export const IN_TUNE_EXIT_CENTS = 10;
export type TuneStatus = "idle" | "flat" | "sharp" | "in-tune";

export function tuneStatus(
  cents: number | null,
  previous: TuneStatus = "idle",
): TuneStatus {
  if (cents === null || !Number.isFinite(cents)) {
    return "idle";
  }
  const abs = Math.abs(cents);
  if (previous === "in-tune") {
    if (abs <= IN_TUNE_EXIT_CENTS) {
      return "in-tune";
    }
  } else if (abs <= IN_TUNE_CENTS) {
    return "in-tune";
  }
  return cents < 0 ? "flat" : "sharp";
}

export type TuneCalloutStyle = "peg" | "tine";

export function tuneCallout(status: TuneStatus, style: TuneCalloutStyle = "peg"): string {
  switch (status) {
    case "flat":
      return style === "tine" ? "Tap bottom ↑" : "Tighten ↑";
    case "sharp":
      return style === "tine" ? "Tap top ↓" : "Loosen ↓";
    case "in-tune":
      return "In tune ✓";
    default:
      return "";
  }
}

export function tuneAction(status: TuneStatus): string {
  switch (status) {
    case "flat":
      return "Tighten the peg";
    case "sharp":
      return "Loosen the peg";
    case "in-tune":
      return "This string is ready";
    default:
      return "";
  }
}

export function midiToFrequency(midi: number, a4: number = DEFAULT_A4): number {
  return a4 * 2 ** ((midi - 69) / 12);
}

export function frequencyToMidi(frequency: number, a4: number = DEFAULT_A4): number {
  return 69 + 12 * Math.log2(frequency / a4);
}

export function centsOff(frequency: number, target: number): number {
  return 1200 * Math.log2(frequency / target);
}

export function detune(frequency: number, cents: number): number {
  return frequency * 2 ** (cents / 1200);
}

export function stringFrequency(
  guitarString: Pick<TunerString, "midi">,
  a4: number = DEFAULT_A4,
): number {
  return midiToFrequency(guitarString.midi, a4);
}

export function formatCents(cents: number): string {
  const rounded = Math.round(cents);
  if (rounded === 0) {
    return "0";
  }
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}
