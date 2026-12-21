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
  number: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  octave: number;
  midi: number;
  label: string;
  spoken: string;
}

/** Standard acoustic/classical guitar tuning, low to high. */
export const STANDARD_STRINGS: readonly GuitarString[] = [
  { number: 6, name: "E", octave: 2, midi: 40, label: "E2", spoken: "6th string" },
  { number: 5, name: "A", octave: 2, midi: 45, label: "A2", spoken: "5th string" },
  { number: 4, name: "D", octave: 3, midi: 50, label: "D3", spoken: "4th string" },
  { number: 3, name: "G", octave: 3, midi: 55, label: "G3", spoken: "3rd string" },
  { number: 2, name: "B", octave: 3, midi: 59, label: "B3", spoken: "2nd string" },
  { number: 1, name: "E", octave: 4, midi: 64, label: "E4", spoken: "1st string" },
];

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

export function tuneCallout(status: TuneStatus): string {
  switch (status) {
    case "flat":
      return "Too flat";
    case "sharp":
      return "Too sharp";
    case "in-tune":
      return "In tune";
    default:
      return "Pick a string";
  }
}

export function tuneAction(status: TuneStatus): string {
  switch (status) {
    case "flat":
      return "Tune up";
    case "sharp":
      return "Tune down";
    case "in-tune":
      return "Leave the peg";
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

export function stringFrequency(guitarString: GuitarString, a4: number = DEFAULT_A4): number {
  return midiToFrequency(guitarString.midi, a4);
}

export function formatCents(cents: number): string {
  const rounded = Math.round(cents);
  if (rounded === 0) {
    return "0";
  }
  return rounded > 0 ? `+${rounded}` : `${rounded}`;
}
