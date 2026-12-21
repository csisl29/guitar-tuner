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

const SELECTED_HARMONICS = [1, 2, 3, 4] as const;
/** Wide enough for a badly out-of-tune open string, without treating noise as a match. */
export const SELECTED_WINDOW_CENTS = 600;

/**
 * Compare a detected pitch only against the string the user selected.
 * Phone mics often miss the low-E fundamental, so harmonics of that same
 * string still count. A badly flat or sharp pluck stays on the chosen string
 * instead of jumping to a neighbor.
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

  const match = bestHarmonicMatch(frequency, a4, selectedIndex, guitarString);
  if (Math.abs(match.cents) > SELECTED_WINDOW_CENTS) {
    return null;
  }
  return match;
}

function bestHarmonicMatch(
  frequency: number,
  a4: number,
  index: number,
  guitarString: GuitarString,
): StringMatch {
  const fundamental = stringFrequency(guitarString, a4);
  let harmonic: number = SELECTED_HARMONICS[0];
  let cents = centsOff(frequency, fundamental);

  for (const n of SELECTED_HARMONICS) {
    const candidate = centsOff(frequency, fundamental * n);
    if (Math.abs(candidate) < Math.abs(cents)) {
      harmonic = n;
      cents = candidate;
    }
  }

  return {
    index,
    guitarString,
    targetFrequency: fundamental,
    cents,
    harmonic,
  };
}
