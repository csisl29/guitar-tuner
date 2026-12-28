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

/** Standard guitalele tuning, low to high: A2 D3 G3 C4 E4 A4 (standard guitar pitched up a fourth). */
export const GUITALELE_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "A", octave: 2, midi: 45, label: "A2", spoken: "6th string", casual: "6 · Thick A" },
  { number: 5, name: "D", octave: 3, midi: 50, label: "D3", spoken: "5th string", casual: "5 · D" },
  { number: 4, name: "G", octave: 3, midi: 55, label: "G3", spoken: "4th string", casual: "4 · G" },
  { number: 3, name: "C", octave: 4, midi: 60, label: "C4", spoken: "3rd string", casual: "3 · C" },
  { number: 2, name: "E", octave: 4, midi: 64, label: "E4", spoken: "2nd string", casual: "2 · E" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · Thin a" },
];

export interface BaritoneUkuleleString {
  number: 1 | 2 | 3 | 4;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard linear baritone ukulele tuning, string 4 to string 1: D3 G3 B3 E4 (the top four guitar strings). */
export const BARITONE_UKULELE_STRINGS: readonly BaritoneUkuleleString[] = [
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th string", casual: "4 · D" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string", casual: "3 · G" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd string", casual: "2 · B" },
  { number: 1, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st string", casual: "1 · E" },
];

export interface LyreString {
  number: number;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard 16-string C major lyre harp, low to high: string 1 = G3 through string 16 = A5. */
export const LYRE_HARP_STRINGS: readonly LyreString[] = [
  { number: 1, name: "G", octave: 3, midi: 55, label: "G3", spoken: "string 1", casual: "1 · G3" },
  { number: 2, name: "A", octave: 3, midi: 57, label: "A3", spoken: "string 2", casual: "2 · A3" },
  { number: 3, name: "B", octave: 3, midi: 59, label: "B3", spoken: "string 3", casual: "3 · B3" },
  { number: 4, name: "C", octave: 4, midi: 60, label: "C4", spoken: "string 4", casual: "4 · C4" },
  { number: 5, name: "D", octave: 4, midi: 62, label: "D4", spoken: "string 5", casual: "5 · D4" },
  { number: 6, name: "E", octave: 4, midi: 64, label: "E4", spoken: "string 6", casual: "6 · E4" },
  { number: 7, name: "F", octave: 4, midi: 65, label: "F4", spoken: "string 7", casual: "7 · F4" },
  { number: 8, name: "G", octave: 4, midi: 67, label: "G4", spoken: "string 8", casual: "8 · G4" },
  { number: 9, name: "A", octave: 4, midi: 69, label: "A4", spoken: "string 9", casual: "9 · A4" },
  { number: 10, name: "B", octave: 4, midi: 71, label: "B4", spoken: "string 10", casual: "10 · B4" },
  { number: 11, name: "C", octave: 5, midi: 72, label: "C5", spoken: "string 11", casual: "11 · C5" },
  { number: 12, name: "D", octave: 5, midi: 74, label: "D5", spoken: "string 12", casual: "12 · D5" },
  { number: 13, name: "E", octave: 5, midi: 76, label: "E5", spoken: "string 13", casual: "13 · E5" },
  { number: 14, name: "F", octave: 5, midi: 77, label: "F5", spoken: "string 14", casual: "14 · F5" },
  { number: 15, name: "G", octave: 5, midi: 79, label: "G5", spoken: "string 15", casual: "15 · G5" },
  { number: 16, name: "A", octave: 5, midi: 81, label: "A5", spoken: "string 16", casual: "16 · A5" },
];

export interface GuzhengString {
  number: number;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
  /** Green-coloured A strings on a standard guzheng: strings 3, 8, 13 and 18. */
  green: boolean;
}

/**
 * Standard 21-string guzheng in D major pentatonic, ordered low to high
 * (index 0 = string 21 = D2, index 20 = string 1 = D6).
 */
export const GUZHENG_STRINGS: readonly GuzhengString[] = [
  { number: 21, name: "D", octave: 2, midi: 38, label: "D2", spoken: "string 21", casual: "21 · D2", green: false },
  { number: 20, name: "E", octave: 2, midi: 40, label: "E2", spoken: "string 20", casual: "20 · E2", green: false },
  { number: 19, name: "F#", octave: 2, midi: 42, label: "F#2", spoken: "string 19", casual: "19 · F#2", green: false },
  { number: 18, name: "A", octave: 2, midi: 45, label: "A2", spoken: "string 18", casual: "18 · A2", green: true },
  { number: 17, name: "B", octave: 2, midi: 47, label: "B2", spoken: "string 17", casual: "17 · B2", green: false },
  { number: 16, name: "D", octave: 3, midi: 50, label: "D3", spoken: "string 16", casual: "16 · D3", green: false },
  { number: 15, name: "E", octave: 3, midi: 52, label: "E3", spoken: "string 15", casual: "15 · E3", green: false },
  { number: 14, name: "F#", octave: 3, midi: 54, label: "F#3", spoken: "string 14", casual: "14 · F#3", green: false },
  { number: 13, name: "A", octave: 3, midi: 57, label: "A3", spoken: "string 13", casual: "13 · A3", green: true },
  { number: 12, name: "B", octave: 3, midi: 59, label: "B3", spoken: "string 12", casual: "12 · B3", green: false },
  { number: 11, name: "D", octave: 4, midi: 62, label: "D4", spoken: "string 11", casual: "11 · D4", green: false },
  { number: 10, name: "E", octave: 4, midi: 64, label: "E4", spoken: "string 10", casual: "10 · E4", green: false },
  { number: 9, name: "F#", octave: 4, midi: 66, label: "F#4", spoken: "string 9", casual: "9 · F#4", green: false },
  { number: 8, name: "A", octave: 4, midi: 69, label: "A4", spoken: "string 8", casual: "8 · A4", green: true },
  { number: 7, name: "B", octave: 4, midi: 71, label: "B4", spoken: "string 7", casual: "7 · B4", green: false },
  { number: 6, name: "D", octave: 5, midi: 74, label: "D5", spoken: "string 6", casual: "6 · D5", green: false },
  { number: 5, name: "E", octave: 5, midi: 76, label: "E5", spoken: "string 5", casual: "5 · E5", green: false },
  { number: 4, name: "F#", octave: 5, midi: 78, label: "F#5", spoken: "string 4", casual: "4 · F#5", green: false },
  { number: 3, name: "A", octave: 5, midi: 81, label: "A5", spoken: "string 3", casual: "3 · A5", green: true },
  { number: 2, name: "B", octave: 5, midi: 83, label: "B5", spoken: "string 2", casual: "2 · B5", green: false },
  { number: 1, name: "D", octave: 6, midi: 86, label: "D6", spoken: "string 1", casual: "1 · D6", green: false },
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

export type TunerString = GuitarString | BaritoneUkuleleString | LyreString | GuzhengString | KalimbaTine;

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
