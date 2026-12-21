import {
  STANDARD_STRINGS,
  centsOff,
  stringFrequency,
  type GuitarString,
} from "./notes";

export interface StringMatch {
  index: number;
  guitarString: GuitarString;
  targetFrequency: number;
  cents: number;
  harmonic: number;
}

/** Wide enough for a badly out-of-tune open string, including +750 cents sharp. */
export const SELECTED_WINDOW_CENTS = 900;
const LOW_STRING_FOLD_INDEXES = new Set([0, 1, 2]); // E2, A2, D3
const OCTAVE_FOLD_BAND_CENTS = 200;

/**
 * Compare a detected pitch only against the string the user selected.
 * Low strings may fold a true 2nd-harmonic reading back to the fundamental.
 * A pitch that is merely very sharp of 1x stays sharp and is never folded.
 */
export function matchGuitarString(
  frequency: number,
  a4: number,
  selectedIndex: number,
): StringMatch | null {
  if (!Number.isFinite(frequency) || frequency <= 0) {
    return null;
  }

  const guitarString = STANDARD_STRINGS[selectedIndex];
  if (!guitarString) {
    return null;
  }

  const folded = foldOctaveJump(frequency, a4, selectedIndex, guitarString);
  const fundamental = stringFrequency(guitarString, a4);
  const cents = centsOff(folded, fundamental);
  if (Math.abs(cents) > SELECTED_WINDOW_CENTS) {
    return null;
  }

  return {
    index: selectedIndex,
    guitarString,
    targetFrequency: fundamental,
    cents,
    harmonic: folded === frequency ? 1 : 2,
  };
}

/**
 * Fold only when the heard pitch sits in a tight band around 2x the selected
 * low string. A +500 to +900 cent sharp fundamental is nowhere near 2x.
 */
function foldOctaveJump(
  frequency: number,
  a4: number,
  selectedIndex: number,
  guitarString: GuitarString,
): number {
  if (!LOW_STRING_FOLD_INDEXES.has(selectedIndex)) {
    return frequency;
  }

  const fundamental = stringFrequency(guitarString, a4);
  const harmonicCents = centsOff(frequency, fundamental * 2);
  if (Math.abs(harmonicCents) <= OCTAVE_FOLD_BAND_CENTS) {
    return frequency / 2;
  }
  return frequency;
}
