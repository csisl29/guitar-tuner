import {
  NOTE_NAMES,
  STANDARD_STRINGS,
  centsOff,
  frequencyToMidi,
  midiToFrequency,
  stringFrequency,
  type TunerString,
} from "./notes";
import { GUITAR_FOLD_INDEXES } from "../instruments";

export interface StringMatch {
  index: number;
  guitarString: TunerString;
  targetFrequency: number;
  cents: number;
  harmonic: number;
}

/** Wide enough for a badly out-of-tune open string, including +750 cents sharp. */
export const SELECTED_WINDOW_CENTS = 900;
const OCTAVE_FOLD_BAND_CENTS = 200;

/**
 * Compare a detected pitch only against the string the user selected.
 * Guitar low strings may fold a true 2nd-harmonic reading back to the fundamental.
 * A pitch that is merely very sharp of 1x stays sharp and is never folded.
 */
export function matchSelectedString(
  frequency: number,
  a4: number,
  selectedIndex: number,
  strings: readonly TunerString[],
  foldIndexes: ReadonlySet<number>,
): StringMatch | null {
  if (!Number.isFinite(frequency) || frequency <= 0) {
    return null;
  }

  const selected = strings[selectedIndex];
  if (!selected) {
    return null;
  }

  const folded = foldOctaveJump(frequency, a4, selectedIndex, selected, foldIndexes);
  const fundamental = stringFrequency(selected, a4);
  const cents = centsOff(folded, fundamental);
  if (Math.abs(cents) > SELECTED_WINDOW_CENTS) {
    return null;
  }

  return {
    index: selectedIndex,
    guitarString: selected,
    targetFrequency: fundamental,
    cents,
    harmonic: folded === frequency ? 1 : 2,
  };
}

export function matchGuitarString(
  frequency: number,
  a4: number,
  selectedIndex: number,
): StringMatch | null {
  return matchSelectedString(frequency, a4, selectedIndex, STANDARD_STRINGS, GUITAR_FOLD_INDEXES);
}

export function chromaticNoteFromMidi(midi: number): {
  name: string;
  octave: number;
  label: string;
} {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12]!;
  const octave = Math.floor(midi / 12) - 1;
  return { name, octave, label: `${name}${octave}` };
}

/** Map any detected frequency to the nearest of the 12 chromatic semitones. */
export function matchChromatic(frequency: number, a4: number): StringMatch | null {
  if (!Number.isFinite(frequency) || frequency <= 0 || !Number.isFinite(a4) || a4 <= 0) {
    return null;
  }

  const midi = Math.round(frequencyToMidi(frequency, a4));
  const note = chromaticNoteFromMidi(midi);
  const targetFrequency = midiToFrequency(midi, a4);
  const cents = centsOff(frequency, targetFrequency);

  return {
    index: midi,
    guitarString: {
      number: 1,
      name: note.name,
      octave: note.octave,
      midi,
      label: note.label,
      spoken: note.label,
      casual: note.label,
    },
    targetFrequency,
    cents,
    harmonic: 1,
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
  selected: TunerString,
  foldIndexes: ReadonlySet<number>,
): number {
  if (!foldIndexes.has(selectedIndex)) {
    return frequency;
  }

  const fundamental = stringFrequency(selected, a4);
  const harmonicCents = centsOff(frequency, fundamental * 2);
  if (Math.abs(harmonicCents) <= OCTAVE_FOLD_BAND_CENTS) {
    return frequency / 2;
  }
  return frequency;
}
