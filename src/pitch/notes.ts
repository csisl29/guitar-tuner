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

export interface UkuleleString {
  number: 1 | 2 | 3 | 4;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
  casual: string;
}

/** Standard re-entrant ukulele tuning, string 4 to string 1. */
export const UKULELE_STRINGS: readonly UkuleleString[] = [
  { number: 4, name: "G", octave: 4, midi: 67, label: "G4", spoken: "4th string", casual: "4 · G" },
  { number: 3, name: "C", octave: 4, midi: 60, label: "C4", spoken: "3rd string", casual: "3 · C" },
  { number: 2, name: "E", octave: 4, midi: 64, label: "E4", spoken: "2nd string", casual: "2 · E" },
  { number: 1, name: "A", octave: 4, midi: 69, label: "A4", spoken: "1st string", casual: "1 · A" },
];

export type TunerString = GuitarString | BaritoneUkuleleString | UkuleleString;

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
