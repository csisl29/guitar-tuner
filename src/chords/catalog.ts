import { DEFAULT_A4, NOTE_NAMES, midiToFrequency } from "../pitch/notes";

export type ChordInstrument = "guitar" | "ukulele";

export interface StringNoteSpec {
  /** 1-indexed from thinnest string (1) to thickest/top string (6 or 4). */
  stringNumber: number;
  /** Fret number: 0 = open, >0 = fretted, null = muted (x). */
  fret: number | null;
  /** Suggested left-hand finger (1-4), or null for open/muted. */
  finger: number | null;
  /** Expected MIDI note number, or null when muted. */
  midi: number | null;
  /** Pitch class name such as "C" or "F#", or null when muted. */
  noteName: string | null;
  /** Scientific octave number, or null when muted. */
  octave: number | null;
  /** Equal-temperament frequency in Hz at A4 = 440 Hz, or null when muted. */
  frequencyHz: number | null;
}

export interface ChordVoicing {
  id: string;
  name: string;
  instrument: ChordInstrument;
  /** Compact fingering string such as "x32010" or "0003". */
  shape: string;
  /** Ordered from lowest/leftmost string on the diagram (string 6 or 4) to string 1. */
  strings: readonly StringNoteSpec[];
  /** Distinct pitch classes (0 = C .. 11 = B) belonging to this chord. */
  pitchClasses: readonly number[];
}

/** Standard guitar open strings (strings 6 to 1): E2, A2, D3, G3, B3, E4. */
export const GUITAR_OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const;

/** Standard re-entrant high-G ukulele open strings (strings 4 to 1): G4, C4, E4, A4. */
export const UKULELE_OPEN_MIDI = [67, 60, 64, 69] as const;

interface RawVoicing {
  id: string;
  name: string;
  frets: readonly (number | null)[];
  fingers: readonly (number | null)[];
}

function buildVoicing(
  instrument: ChordInstrument,
  openMidi: readonly number[],
  raw: RawVoicing,
  a4 = DEFAULT_A4,
): ChordVoicing {
  const totalStrings = openMidi.length;
  const strings: StringNoteSpec[] = raw.frets.map((fret, idx) => {
    const stringNumber = totalStrings - idx;
    const finger = raw.fingers[idx] ?? null;
    if (fret === null) {
      return {
        stringNumber,
        fret: null,
        finger: null,
        midi: null,
        noteName: null,
        octave: null,
        frequencyHz: null,
      };
    }
    const midi = openMidi[idx]! + fret;
    const pitchClass = ((midi % 12) + 12) % 12;
    const noteName = NOTE_NAMES[pitchClass]!;
    const octave = Math.floor(midi / 12) - 1;
    const frequencyHz = midiToFrequency(midi, a4);
    return {
      stringNumber,
      fret,
      finger,
      midi,
      noteName,
      octave,
      frequencyHz,
    };
  });

  const shape = raw.frets.map((f) => (f === null ? "x" : String(f))).join("");
  const pcSet = new Set<number>();
  for (const s of strings) {
    if (s.midi !== null) {
      pcSet.add(((s.midi % 12) + 12) % 12);
    }
  }

  return {
    id: raw.id,
    name: raw.name,
    instrument,
    shape,
    strings,
    pitchClasses: [...pcSet].sort((a, b) => a - b),
  };
}

const RAW_GUITAR_CHORDS: readonly RawVoicing[] = [
  { id: "C", name: "C", frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null] },
  { id: "G", name: "G", frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3] },
  { id: "D", name: "D", frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2] },
  { id: "A", name: "A", frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null] },
  { id: "E", name: "E", frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null] },
  { id: "Am", name: "Am", frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null] },
  { id: "Em", name: "Em", frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null] },
  { id: "Dm", name: "Dm", frets: [null, null, 0, 2, 3, 1], fingers: [null, null, null, 2, 3, 1] },
];

const RAW_UKULELE_CHORDS: readonly RawVoicing[] = [
  { id: "C", name: "C", frets: [0, 0, 0, 3], fingers: [null, null, null, 3] },
  { id: "G", name: "G", frets: [0, 2, 3, 2], fingers: [null, 1, 3, 2] },
  { id: "Am", name: "Am", frets: [2, 0, 0, 0], fingers: [2, null, null, null] },
  { id: "F", name: "F", frets: [2, 0, 1, 0], fingers: [2, null, 1, null] },
  { id: "D", name: "D", frets: [2, 2, 2, 0], fingers: [1, 2, 3, null] },
  { id: "A", name: "A", frets: [2, 1, 0, 0], fingers: [2, 1, null, null] },
  { id: "Em", name: "Em", frets: [0, 4, 3, 2], fingers: [null, 3, 2, 1] },
  { id: "Dm", name: "Dm", frets: [2, 2, 1, 0], fingers: [2, 3, 1, null] },
];

export const GUITAR_CHORDS: readonly ChordVoicing[] = RAW_GUITAR_CHORDS.map((raw) =>
  buildVoicing("guitar", GUITAR_OPEN_MIDI, raw),
);

export const UKULELE_CHORDS: readonly ChordVoicing[] = RAW_UKULELE_CHORDS.map((raw) =>
  buildVoicing("ukulele", UKULELE_OPEN_MIDI, raw),
);

export const CHORDS_BY_INSTRUMENT: Record<ChordInstrument, readonly ChordVoicing[]> = {
  guitar: GUITAR_CHORDS,
  ukulele: UKULELE_CHORDS,
};

export function getChord(instrument: ChordInstrument, id: string): ChordVoicing | undefined {
  return CHORDS_BY_INSTRUMENT[instrument].find((c) => c.id === id);
}
