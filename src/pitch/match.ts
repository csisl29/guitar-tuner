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

const AUTO_WINDOW_CENTS = 180;
const LOCK_HARMONICS = [1, 2, 3, 4] as const;
const AUTO_HARMONICS = [1, 2, 3] as const;

/**
 * Map a detected pitch onto one of the six standard strings.
 * Phone mics often miss the low-E fundamental, so 2nd/3rd harmonics
 * still resolve to the open string they belong to.
 */
export function matchGuitarString(
  frequency: number,
  a4: number,
  lockedIndex: number | null,
): StringMatch | null {
  if (!Number.isFinite(frequency) || frequency <= 0) {
    return null;
  }

  if (lockedIndex !== null) {
    const guitarString = STANDARD_STRINGS[lockedIndex];
    if (!guitarString) {
      return null;
    }
    return bestHarmonicMatch(frequency, a4, lockedIndex, guitarString, LOCK_HARMONICS);
  }

  let best: StringMatch | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let index = 0; index < STANDARD_STRINGS.length; index++) {
    const guitarString = STANDARD_STRINGS[index]!;
    const match = bestHarmonicMatch(frequency, a4, index, guitarString, AUTO_HARMONICS);
    const absCents = Math.abs(match.cents);
    if (absCents > AUTO_WINDOW_CENTS) {
      continue;
    }
    // Prefer a fundamental lock over a harmonic coincidence.
    const score = absCents + (match.harmonic - 1) * 10;
    if (score < bestScore) {
      bestScore = score;
      best = match;
    }
  }

  return best;
}

function bestHarmonicMatch(
  frequency: number,
  a4: number,
  index: number,
  guitarString: GuitarString,
  harmonics: readonly number[],
): StringMatch {
  const fundamental = stringFrequency(guitarString, a4);
  let harmonic: number = harmonics[0] ?? 1;
  let cents = centsOff(frequency, fundamental);

  for (const n of harmonics) {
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
