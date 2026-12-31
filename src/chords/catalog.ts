import { DEFAULT_A4, midiToFrequency } from "../pitch/notes";
import { EXTRA_VOICINGS } from "./extra-voicings";

export type ChordInstrument = "guitar" | "ukulele" | "baritone" | "guitalele";

export type ChordTypeId =
  | "major"
  | "m"
  | "7"
  | "m7"
  | "maj7"
  | "sus2"
  | "sus4"
  | "5"
  | "6"
  | "m6"
  | "9"
  | "add9"
  | "dim"
  | "dim7"
  | "aug"
  | "7sus4"
  | "m7b5";

export interface ChordRootInfo {
  pc: number;
  /** ASCII key for IDs, e.g. "C", "Cs", "Bb". */
  key: string;
  /** Musical display name, e.g. "B♭", "F#". */
  name: string;
  /** Picker label showing both enharmonic names where applicable. */
  pickerLabel: string;
  /** Whether to spell accidentals with flats for this root. */
  preferFlats: boolean;
}

export interface ChordTypeInfo {
  id: ChordTypeId;
  /** Short picker label. */
  label: string;
  /** Suffix appended to root name, e.g. "", "m", "maj7". */
  suffix: string;
  /** Pitch-class intervals from root (0..11). */
  intervals: readonly number[];
}

export const CHORD_ROOTS: readonly ChordRootInfo[] = [
  { pc: 0, key: "C", name: "C", pickerLabel: "C", preferFlats: false },
  { pc: 1, key: "Cs", name: "C#", pickerLabel: "C#/D♭", preferFlats: false },
  { pc: 2, key: "D", name: "D", pickerLabel: "D", preferFlats: false },
  { pc: 3, key: "Eb", name: "E♭", pickerLabel: "D#/E♭", preferFlats: true },
  { pc: 4, key: "E", name: "E", pickerLabel: "E", preferFlats: false },
  { pc: 5, key: "F", name: "F", pickerLabel: "F", preferFlats: true },
  { pc: 6, key: "Fs", name: "F#", pickerLabel: "F#/G♭", preferFlats: false },
  { pc: 7, key: "G", name: "G", pickerLabel: "G", preferFlats: false },
  { pc: 8, key: "Ab", name: "A♭", pickerLabel: "G#/A♭", preferFlats: true },
  { pc: 9, key: "A", name: "A", pickerLabel: "A", preferFlats: false },
  { pc: 10, key: "Bb", name: "B♭", pickerLabel: "A#/B♭", preferFlats: true },
  { pc: 11, key: "B", name: "B", pickerLabel: "B", preferFlats: false },
];

export const CHORD_TYPES: readonly ChordTypeInfo[] = [
  { id: "major", label: "Major", suffix: "", intervals: [0, 4, 7] },
  { id: "m", label: "Minor (m)", suffix: "m", intervals: [0, 3, 7] },
  { id: "7", label: "7", suffix: "7", intervals: [0, 4, 7, 10] },
  { id: "m7", label: "m7", suffix: "m7", intervals: [0, 3, 7, 10] },
  { id: "maj7", label: "maj7", suffix: "maj7", intervals: [0, 4, 7, 11] },
  { id: "sus2", label: "sus2", suffix: "sus2", intervals: [0, 2, 7] },
  { id: "sus4", label: "sus4", suffix: "sus4", intervals: [0, 5, 7] },
  { id: "5", label: "5 (power)", suffix: "5", intervals: [0, 7] },
  { id: "6", label: "6", suffix: "6", intervals: [0, 4, 7, 9] },
  { id: "m6", label: "m6", suffix: "m6", intervals: [0, 3, 7, 9] },
  { id: "9", label: "9", suffix: "9", intervals: [0, 4, 7, 10, 2] },
  { id: "add9", label: "add9", suffix: "add9", intervals: [0, 2, 4, 7] },
  { id: "dim", label: "dim", suffix: "dim", intervals: [0, 3, 6] },
  { id: "dim7", label: "dim7", suffix: "dim7", intervals: [0, 3, 6, 9] },
  { id: "aug", label: "aug", suffix: "aug", intervals: [0, 4, 8] },
  { id: "7sus4", label: "7sus4", suffix: "7sus4", intervals: [0, 5, 7, 10] },
  { id: "m7b5", label: "m7♭5", suffix: "m7♭5", intervals: [0, 3, 6, 10] },
];

/**
 * Documented voicing rules (checked by tests/chord-library.test.ts):
 * - Every voicing sounds only chord tones and includes the root.
 * - Every voicing includes the chord's 3rd, except power chords (5), sus2, sus4
 *   and 7sus4, which have no 3rd.
 * - 9 chords on ukulele and baritone ukulele (4 strings, 5 chord tones) may omit
 *   the 5th. On guitar and guitalele, 9 chords include all five tones.
 * - Power chords (5) use 2 or 3 strings (root, 5th, optional octave) on guitar
 *   and guitalele, with the other strings muted; on ukulele and baritone they
 *   use 2 to 4 strings.
 * - Fretted notes span at most 4 frets, or 5 frets when the lowest fretted note
 *   is at fret 7 or higher. No two voicings of the same chord share a shape.
 */

const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
const FLAT_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"] as const;

export function getRootInfo(pc: number): ChordRootInfo {
  const norm = ((pc % 12) + 12) % 12;
  return CHORD_ROOTS[norm]!;
}

export function getTypeInfo(id: ChordTypeId): ChordTypeInfo {
  return CHORD_TYPES.find((t) => t.id === id) ?? CHORD_TYPES[0]!;
}

function preferFlatsForChord(rootPc: number, type: ChordTypeId): boolean {
  const root = getRootInfo(rootPc);
  if (root.preferFlats) return true;
  // Minor and dominant chords on C, G, D naturally spell their b3 / b7 with flats.
  if ((type === "m" || type === "m7" || type === "m6" || type === "m7b5") && (rootPc === 0 || rootPc === 7 || rootPc === 2)) {
    return true;
  }
  if (type === "7" && (rootPc === 0 || rootPc === 7)) {
    return true;
  }
  return false;
}

export interface StringNoteSpec {
  /** 1-indexed from thinnest string (1) to thickest/top string (6 or 4). */
  stringNumber: number;
  /** Fret number: 0 = open, >0 = fretted, null = muted (x). */
  fret: number | null;
  /** Suggested left-hand finger (1-4), or null for open/muted. */
  finger: number | null;
  /** Expected MIDI note number, or null when muted. */
  midi: number | null;
  /** Pitch class name such as "C", "F#", or "B♭", or null when muted. */
  noteName: string | null;
  /** Scientific octave number, or null when muted. */
  octave: number | null;
  /** Equal-temperament frequency in Hz at A4 = 440 Hz, or null when muted. */
  frequencyHz: number | null;
}

export interface BarreSpec {
  fret: number;
  /** 0-indexed leftmost string in the barre. */
  fromIndex: number;
  /** 0-indexed rightmost string in the barre. */
  toIndex: number;
  finger: number;
}

export interface ChordVoicing {
  id: string;
  name: string;
  instrument: ChordInstrument;
  rootPc: number;
  type: ChordTypeId;
  /** Human-readable shape label, e.g. "Open", "E-shape · 5fr", "G shape". */
  shapeLabel: string;
  /** Optional small subtitle shown on chips or diagram header (e.g. "G shape" on guitalele). */
  subtitle?: string;
  /** Compact fingering string such as "x32010" or "0003". */
  shape: string;
  /** Starting fret row on the diagram (1 for open-position chords). */
  baseFret: number;
  /** Optional barre bar across strings at a single fret. */
  barre?: BarreSpec;
  /** Ordered from lowest/leftmost string on the diagram (string 6 or 4) to string 1. */
  strings: readonly StringNoteSpec[];
  /** Distinct pitch classes (0 = C .. 11 = B) belonging to this chord. */
  pitchClasses: readonly number[];
  /** True for the 8 default beginner chips on the instrument page. */
  isBeginner?: boolean;
}

/** Standard guitar open strings (strings 6 to 1): E2, A2, D3, G3, B3, E4. */
export const GUITAR_OPEN_MIDI = [40, 45, 50, 55, 59, 64] as const;

/** Standard re-entrant high-G ukulele open strings (strings 4 to 1): G4, C4, E4, A4. */
export const UKULELE_OPEN_MIDI = [67, 60, 64, 69] as const;

/** Standard baritone ukulele open strings (strings 4 to 1): D3, G3, B3, E4. */
export const BARITONE_OPEN_MIDI = [50, 55, 59, 64] as const;

/** Standard guitalele open strings (strings 6 to 1): A2, D3, G3, C4, E4, A4. */
export const GUITALELE_OPEN_MIDI = [45, 50, 55, 60, 64, 69] as const;

export const OPEN_MIDI_BY_INSTRUMENT: Record<ChordInstrument, readonly number[]> = {
  guitar: GUITAR_OPEN_MIDI,
  ukulele: UKULELE_OPEN_MIDI,
  baritone: BARITONE_OPEN_MIDI,
  guitalele: GUITALELE_OPEN_MIDI,
};

interface RawVoicing {
  id: string;
  rootPc: number;
  type: ChordTypeId;
  name?: string;
  shapeLabel: string;
  subtitle?: string;
  frets: readonly (number | null)[];
  fingers: readonly (number | null)[];
  barre?: BarreSpec;
  isBeginner?: boolean;
}

function buildVoicing(
  instrument: ChordInstrument,
  openMidi: readonly number[],
  raw: RawVoicing,
  a4 = DEFAULT_A4,
): ChordVoicing {
  const root = getRootInfo(raw.rootPc);
  const typeInfo = getTypeInfo(raw.type);
  const useFlats = preferFlatsForChord(raw.rootPc, raw.type);
  const noteTable = useFlats ? FLAT_NAMES : SHARP_NAMES;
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
    const noteName = noteTable[pitchClass]!;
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

  const fretted = raw.frets.filter((f): f is number => f !== null && f > 0);
  const minFret = fretted.length > 0 ? Math.min(...fretted) : 1;
  const maxFret = fretted.length > 0 ? Math.max(...fretted) : 1;
  const baseFret = maxFret <= 4 ? 1 : minFret;

  const shape = raw.frets
    .map((f) => (f === null ? "x" : f >= 10 ? "(" + f + ")" : String(f)))
    .join("");

  const pcSet = new Set<number>();
  for (const s of strings) {
    if (s.midi !== null) {
      pcSet.add(((s.midi % 12) + 12) % 12);
    }
  }

  return {
    id: raw.id,
    name: raw.name ?? root.name + typeInfo.suffix,
    instrument,
    rootPc: raw.rootPc,
    type: raw.type,
    shapeLabel: raw.shapeLabel,
    subtitle: raw.subtitle,
    shape,
    baseFret,
    barre: raw.barre,
    strings,
    pitchClasses: [...pcSet].sort((a, b) => a - b),
    isBeginner: raw.isBeginner,
  };
}

// ---------- Curated open voicings ----------

interface OpenTemplate {
  /** Beginner chord ID (e.g. "C", "Am") if this is one of the 8 default chips. */
  beginnerId?: string;
  rootPc: number;
  type: ChordTypeId;
  frets: readonly (number | null)[];
  fingers: readonly (number | null)[];
  /** Guitar shape name (used on guitalele as subtitle, e.g. "G shape"). */
  guitarShapeName?: string;
}

const GUITAR_OPEN_TEMPLATES: readonly OpenTemplate[] = [
  // 8 beginner chords (exact order preserved)
  { beginnerId: "C", rootPc: 0, type: "major", frets: [null, 3, 2, 0, 1, 0], fingers: [null, 3, 2, null, 1, null], guitarShapeName: "C shape" },
  { beginnerId: "G", rootPc: 7, type: "major", frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, null, null, null, 3], guitarShapeName: "G shape" },
  { beginnerId: "D", rootPc: 2, type: "major", frets: [null, null, 0, 2, 3, 2], fingers: [null, null, null, 1, 3, 2], guitarShapeName: "D shape" },
  { beginnerId: "A", rootPc: 9, type: "major", frets: [null, 0, 2, 2, 2, 0], fingers: [null, null, 1, 2, 3, null], guitarShapeName: "A shape" },
  { beginnerId: "E", rootPc: 4, type: "major", frets: [0, 2, 2, 1, 0, 0], fingers: [null, 2, 3, 1, null, null], guitarShapeName: "E shape" },
  { beginnerId: "Am", rootPc: 9, type: "m", frets: [null, 0, 2, 2, 1, 0], fingers: [null, null, 2, 3, 1, null], guitarShapeName: "Am shape" },
  { beginnerId: "Em", rootPc: 4, type: "m", frets: [0, 2, 2, 0, 0, 0], fingers: [null, 2, 3, null, null, null], guitarShapeName: "Em shape" },
  { beginnerId: "Dm", rootPc: 2, type: "m", frets: [null, null, 0, 2, 3, 1], fingers: [null, null, null, 2, 3, 1], guitarShapeName: "Dm shape" },

  // Additional standard open voicings (7, m7, maj7, sus2, sus4)
  { rootPc: 7, type: "7", frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, null, null, null, 1], guitarShapeName: "G7 shape" },
  { rootPc: 2, type: "7", frets: [null, null, 0, 2, 1, 2], fingers: [null, null, null, 2, 1, 3], guitarShapeName: "D7 shape" },
  { rootPc: 9, type: "7", frets: [null, 0, 2, 0, 2, 0], fingers: [null, null, 2, null, 3, null], guitarShapeName: "A7 shape" },
  { rootPc: 4, type: "7", frets: [0, 2, 0, 1, 0, 0], fingers: [null, 2, null, 1, null, null], guitarShapeName: "E7 shape" },
  { rootPc: 11, type: "7", frets: [null, 2, 1, 2, 0, 2], fingers: [null, 2, 1, 3, null, 4], guitarShapeName: "B7 shape" },

  { rootPc: 9, type: "m7", frets: [null, 0, 2, 0, 1, 0], fingers: [null, null, 2, null, 1, null], guitarShapeName: "Am7 shape" },
  { rootPc: 4, type: "m7", frets: [0, 2, 0, 0, 0, 0], fingers: [null, 2, null, null, null, null], guitarShapeName: "Em7 shape" },
  { rootPc: 2, type: "m7", frets: [null, null, 0, 2, 1, 1], fingers: [null, null, null, 2, 1, 1], guitarShapeName: "Dm7 shape" },

  { rootPc: 0, type: "maj7", frets: [null, 3, 2, 0, 0, 0], fingers: [null, 3, 2, null, null, null], guitarShapeName: "Cmaj7 shape" },
  { rootPc: 7, type: "maj7", frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, null, null, null, 1], guitarShapeName: "Gmaj7 shape" },
  { rootPc: 2, type: "maj7", frets: [null, null, 0, 2, 2, 2], fingers: [null, null, null, 1, 2, 3], guitarShapeName: "Dmaj7 shape" },
  { rootPc: 9, type: "maj7", frets: [null, 0, 2, 1, 2, 0], fingers: [null, null, 2, 1, 3, null], guitarShapeName: "Amaj7 shape" },
  { rootPc: 4, type: "maj7", frets: [0, 2, 1, 1, 0, 0], fingers: [null, 3, 1, 2, null, null], guitarShapeName: "Emaj7 shape" },
  { rootPc: 5, type: "maj7", frets: [null, null, 3, 2, 1, 0], fingers: [null, null, 3, 2, 1, null], guitarShapeName: "Fmaj7 shape" },

  { rootPc: 2, type: "sus2", frets: [null, null, 0, 2, 3, 0], fingers: [null, null, null, 1, 3, null], guitarShapeName: "Dsus2 shape" },
  { rootPc: 9, type: "sus2", frets: [null, 0, 2, 2, 0, 0], fingers: [null, null, 2, 3, null, null], guitarShapeName: "Asus2 shape" },
  { rootPc: 0, type: "sus2", frets: [null, 3, 0, 0, 1, 3], fingers: [null, 2, null, null, 1, 4], guitarShapeName: "Csus2 shape" },
  { rootPc: 7, type: "sus2", frets: [3, 0, 0, 0, 3, 3], fingers: [2, null, null, null, 3, 4], guitarShapeName: "Gsus2 shape" },

  { rootPc: 2, type: "sus4", frets: [null, null, 0, 2, 3, 3], fingers: [null, null, null, 1, 2, 3], guitarShapeName: "Dsus4 shape" },
  { rootPc: 9, type: "sus4", frets: [null, 0, 2, 2, 3, 0], fingers: [null, null, 1, 2, 3, null], guitarShapeName: "Asus4 shape" },
  { rootPc: 4, type: "sus4", frets: [0, 2, 2, 2, 0, 0], fingers: [null, 1, 2, 3, null, null], guitarShapeName: "Esus4 shape" },
  { rootPc: 0, type: "sus4", frets: [null, 3, 3, 0, 1, 1], fingers: [null, 3, 4, null, 1, 1], guitarShapeName: "Csus4 shape" },
  { rootPc: 7, type: "sus4", frets: [3, 3, 0, 0, 1, 3], fingers: [2, 3, null, null, 1, 4], guitarShapeName: "Gsus4 shape" },
];

const UKULELE_OPEN_TEMPLATES: readonly OpenTemplate[] = [
  // 8 beginner chords (exact order preserved)
  { beginnerId: "C", rootPc: 0, type: "major", frets: [0, 0, 0, 3], fingers: [null, null, null, 3] },
  { beginnerId: "G", rootPc: 7, type: "major", frets: [0, 2, 3, 2], fingers: [null, 1, 3, 2] },
  { beginnerId: "Am", rootPc: 9, type: "m", frets: [2, 0, 0, 0], fingers: [2, null, null, null] },
  { beginnerId: "F", rootPc: 5, type: "major", frets: [2, 0, 1, 0], fingers: [2, null, 1, null] },
  { beginnerId: "D", rootPc: 2, type: "major", frets: [2, 2, 2, 0], fingers: [1, 2, 3, null] },
  { beginnerId: "A", rootPc: 9, type: "major", frets: [2, 1, 0, 0], fingers: [2, 1, null, null] },
  { beginnerId: "Em", rootPc: 4, type: "m", frets: [0, 4, 3, 2], fingers: [null, 3, 2, 1] },
  { beginnerId: "Dm", rootPc: 2, type: "m", frets: [2, 2, 1, 0], fingers: [2, 3, 1, null] },

  // Additional standard open ukulele voicings
  { rootPc: 7, type: "m", frets: [0, 2, 3, 1], fingers: [null, 2, 3, 1] },
  { rootPc: 0, type: "m", frets: [0, 3, 3, 3], fingers: [null, 1, 2, 3] },
  { rootPc: 0, type: "7", frets: [0, 0, 0, 1], fingers: [null, null, null, 1] },
  { rootPc: 7, type: "7", frets: [0, 2, 1, 2], fingers: [null, 2, 1, 3] },
  { rootPc: 2, type: "7", frets: [2, 2, 2, 3], fingers: [1, 1, 1, 2] },
  { rootPc: 9, type: "7", frets: [0, 1, 0, 0], fingers: [null, 1, null, null] },
  { rootPc: 4, type: "7", frets: [1, 2, 0, 2], fingers: [1, 2, null, 3] },
  { rootPc: 5, type: "7", frets: [2, 3, 1, 3], fingers: [2, 3, 1, 4] },
  { rootPc: 9, type: "m7", frets: [0, 0, 0, 0], fingers: [null, null, null, null] },
  { rootPc: 4, type: "m7", frets: [0, 2, 0, 2], fingers: [null, 1, null, 2] },
  { rootPc: 2, type: "m7", frets: [2, 2, 1, 3], fingers: [2, 3, 1, 4] },
  { rootPc: 7, type: "m7", frets: [0, 2, 1, 1], fingers: [null, 2, 1, 1] },
  { rootPc: 0, type: "maj7", frets: [0, 0, 0, 2], fingers: [null, null, null, 2] },
  { rootPc: 5, type: "maj7", frets: [2, 4, 1, 3], fingers: [2, 4, 1, 3] },
  { rootPc: 7, type: "maj7", frets: [0, 2, 2, 2], fingers: [null, 1, 2, 3] },
  { rootPc: 9, type: "maj7", frets: [1, 1, 0, 0], fingers: [1, 2, null, null] },
  { rootPc: 0, type: "sus2", frets: [0, 2, 3, 3], fingers: [null, 1, 2, 3] },
  { rootPc: 7, type: "sus2", frets: [0, 2, 3, 0], fingers: [null, 1, 2, null] },
  { rootPc: 2, type: "sus2", frets: [2, 2, 0, 0], fingers: [1, 2, null, null] },
  { rootPc: 0, type: "sus4", frets: [0, 0, 1, 3], fingers: [null, null, 1, 3] },
  { rootPc: 7, type: "sus4", frets: [0, 2, 3, 3], fingers: [null, 1, 2, 3] },
  { rootPc: 5, type: "sus4", frets: [3, 0, 1, 3], fingers: [3, null, 1, 4] },
  { rootPc: 9, type: "sus4", frets: [2, 2, 0, 0], fingers: [1, 2, null, null] },
];

const BARITONE_OPEN_TEMPLATES: readonly OpenTemplate[] = [
  // 8 beginner baritone ukulele chords (D3 G3 B3 E4 = guitar top 4 strings)
  { beginnerId: "G", rootPc: 7, type: "major", frets: [0, 0, 0, 3], fingers: [null, null, null, 3] },
  { beginnerId: "C", rootPc: 0, type: "major", frets: [2, 0, 1, 0], fingers: [2, null, 1, null] },
  { beginnerId: "D", rootPc: 2, type: "major", frets: [0, 2, 3, 2], fingers: [null, 1, 3, 2] },
  { beginnerId: "Em", rootPc: 4, type: "m", frets: [2, 0, 0, 0], fingers: [2, null, null, null] },
  { beginnerId: "Am", rootPc: 9, type: "m", frets: [2, 2, 1, 0], fingers: [2, 3, 1, null] },
  { beginnerId: "E", rootPc: 4, type: "major", frets: [2, 1, 0, 0], fingers: [2, 1, null, null] },
  { beginnerId: "A", rootPc: 9, type: "major", frets: [2, 2, 2, 0], fingers: [1, 2, 3, null] },
  { beginnerId: "Dm", rootPc: 2, type: "m", frets: [0, 2, 3, 1], fingers: [null, 2, 3, 1] },

  // Additional standard open baritone voicings
  { rootPc: 7, type: "7", frets: [0, 0, 0, 1], fingers: [null, null, null, 1] },
  { rootPc: 0, type: "7", frets: [2, 3, 1, 3], fingers: [2, 3, 1, 4] },
  { rootPc: 2, type: "7", frets: [0, 2, 1, 2], fingers: [null, 2, 1, 3] },
  { rootPc: 4, type: "7", frets: [0, 1, 0, 0], fingers: [null, 1, null, null] },
  { rootPc: 9, type: "7", frets: [2, 2, 2, 3], fingers: [1, 1, 1, 2] },
  { rootPc: 4, type: "m7", frets: [0, 0, 0, 0], fingers: [null, null, null, null] },
  { rootPc: 9, type: "m7", frets: [2, 2, 1, 3], fingers: [2, 3, 1, 4] },
  { rootPc: 2, type: "m7", frets: [0, 2, 1, 1], fingers: [null, 2, 1, 1] },
  { rootPc: 7, type: "maj7", frets: [0, 0, 0, 2], fingers: [null, null, null, 2] },
  { rootPc: 2, type: "maj7", frets: [0, 2, 2, 2], fingers: [null, 1, 2, 3] },
  { rootPc: 4, type: "maj7", frets: [1, 1, 0, 0], fingers: [1, 2, null, null] },
  { rootPc: 9, type: "maj7", frets: [2, 2, 2, 4], fingers: [1, 1, 1, 3] },
  { rootPc: 2, type: "sus2", frets: [0, 2, 3, 0], fingers: [null, 1, 2, null] },
  { rootPc: 9, type: "sus2", frets: [2, 2, 0, 0], fingers: [1, 2, null, null] },
  { rootPc: 2, type: "sus4", frets: [0, 2, 3, 3], fingers: [null, 1, 2, 3] },
  { rootPc: 4, type: "sus4", frets: [2, 2, 0, 0], fingers: [1, 2, null, null] },
  { rootPc: 7, type: "sus4", frets: [0, 0, 1, 3], fingers: [null, null, 1, 3] },
];

// Guitalele beginner order (by sounding chord name: C, G, D, A, F, Am, Dm, Gm)
const GUITALELE_BEGINNER_ORDER: readonly { guitarRootPc: number; type: ChordTypeId; id: string }[] = [
  { guitarRootPc: 7, type: "major", id: "C" },   // G shape -> sounds C
  { guitarRootPc: 2, type: "major", id: "G" },   // D shape -> sounds G
  { guitarRootPc: 9, type: "major", id: "D" },   // A shape -> sounds D
  { guitarRootPc: 4, type: "major", id: "A" },   // E shape -> sounds A
  { guitarRootPc: 0, type: "major", id: "F" },   // C shape -> sounds F
  { guitarRootPc: 4, type: "m", id: "Am" },      // Em shape -> sounds Am
  { guitarRootPc: 9, type: "m", id: "Dm" },      // Am shape -> sounds Dm
  { guitarRootPc: 2, type: "m", id: "Gm" },      // Dm shape -> sounds Gm
];

// ---------- Movable barre shape templates ----------

interface MovableTemplate {
  shapeKey: string;
  shapeName: string;
  /** Sounding root pitch class when barre fret = 0. */
  baseRootPc: number;
  offsets: readonly (number | null)[];
  fingers: readonly (number | null)[];
  /** Barre span in 0-based string indices, or null if no barre bar. */
  barreSpan: readonly [number, number] | null;
}

const SIX_STRING_E_MOVABLE: Partial<Record<ChordTypeId, Omit<MovableTemplate, "baseRootPc">>> = {
  major: { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, 2, 2, 1, 0, 0], fingers: [1, 3, 4, 2, 1, 1], barreSpan: [0, 5] },
  m:     { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, 2, 2, 0, 0, 0], fingers: [1, 3, 4, 1, 1, 1], barreSpan: [0, 5] },
  "7":   { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, 2, 0, 1, 0, 0], fingers: [1, 3, 1, 2, 1, 1], barreSpan: [0, 5] },
  m7:    { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, 2, 0, 0, 0, 0], fingers: [1, 3, 1, 1, 1, 1], barreSpan: [0, 5] },
  maj7:  { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, null, 1, 1, 0, null], fingers: [1, null, 3, 4, 2, null], barreSpan: null },
  sus4:  { shapeKey: "e-barre", shapeName: "E-shape", offsets: [0, 2, 2, 2, 0, 0], fingers: [1, 2, 3, 4, 1, 1], barreSpan: [0, 5] },
};

const SIX_STRING_A_MOVABLE: Partial<Record<ChordTypeId, Omit<MovableTemplate, "baseRootPc">>> = {
  major: { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 2, 2, 0], fingers: [null, 1, 2, 3, 4, 1], barreSpan: [1, 5] },
  m:     { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 2, 1, 0], fingers: [null, 1, 3, 4, 2, 1], barreSpan: [1, 5] },
  "7":   { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 0, 2, 0], fingers: [null, 1, 3, 1, 4, 1], barreSpan: [1, 5] },
  m7:    { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 0, 1, 0], fingers: [null, 1, 3, 1, 2, 1], barreSpan: [1, 5] },
  maj7:  { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 1, 2, 0], fingers: [null, 1, 3, 2, 4, 1], barreSpan: [1, 5] },
  sus2:  { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 2, 0, 0], fingers: [null, 1, 3, 4, 1, 1], barreSpan: [1, 5] },
  sus4:  { shapeKey: "a-barre", shapeName: "A-shape", offsets: [null, 0, 2, 2, 3, 0], fingers: [null, 1, 2, 3, 4, 1], barreSpan: [1, 5] },
};

// 4-string movable templates (shared geometry between ukulele A/G shapes and baritone E/D shapes!)
const FOUR_STRING_PRIMARY_MOVABLE: Partial<Record<ChordTypeId, Omit<MovableTemplate, "baseRootPc" | "shapeKey" | "shapeName">>> = {
  major: { offsets: [2, 1, 0, 0], fingers: [3, 2, 1, 1], barreSpan: [2, 3] },
  m:     { offsets: [2, 0, 0, 0], fingers: [3, 1, 1, 1], barreSpan: [1, 3] },
  "7":   { offsets: [0, 1, 0, 0], fingers: [1, 2, 1, 1], barreSpan: [0, 3] },
  m7:    { offsets: [0, 0, 0, 0], fingers: [1, 1, 1, 1], barreSpan: [0, 3] },
  maj7:  { offsets: [1, 1, 0, 0], fingers: [2, 3, 1, 1], barreSpan: [2, 3] },
  sus4:  { offsets: [2, 2, 0, 0], fingers: [3, 4, 1, 1], barreSpan: [2, 3] },
};

const FOUR_STRING_SECONDARY_MOVABLE: Partial<Record<ChordTypeId, Omit<MovableTemplate, "baseRootPc" | "shapeKey" | "shapeName">>> = {
  major: { offsets: [0, 2, 3, 2], fingers: [1, 2, 4, 3], barreSpan: null },
  m:     { offsets: [0, 2, 3, 1], fingers: [1, 3, 4, 2], barreSpan: null },
  "7":   { offsets: [0, 2, 1, 2], fingers: [1, 3, 2, 4], barreSpan: null },
  m7:    { offsets: [0, 2, 1, 1], fingers: [1, 4, 2, 3], barreSpan: null },
  maj7:  { offsets: [0, 2, 2, 2], fingers: [1, 2, 3, 4], barreSpan: null },
  sus2:  { offsets: [0, 2, 3, 0], fingers: [1, 2, 3, 1], barreSpan: [0, 3] },
  sus4:  { offsets: [0, 2, 3, 3], fingers: [1, 2, 3, 4], barreSpan: null },
};

function buildMovableFor(
  instrument: ChordInstrument,
  openMidi: readonly number[],
  rootPc: number,
  type: ChordTypeId,
  tpl: MovableTemplate,
): ChordVoicing | null {
  const fret = (rootPc - tpl.baseRootPc + 12) % 12;
  if (fret === 0) return null; // Fret 0 is the open voicing, not a barre.
  const frets = tpl.offsets.map((o) => (o === null ? null : o + fret));
  const root = getRootInfo(rootPc);
  const id = `${root.key}:${type}:${tpl.shapeKey}`;
  const shapeLabel = `${tpl.shapeName} · ${fret}fr`;
  const barre: BarreSpec | undefined = tpl.barreSpan
    ? { fret, fromIndex: tpl.barreSpan[0], toIndex: tpl.barreSpan[1], finger: 1 }
    : undefined;
  return buildVoicing(instrument, openMidi, {
    id,
    rootPc,
    type,
    shapeLabel,
    subtitle: shapeLabel,
    frets,
    fingers: tpl.fingers,
    barre,
  });
}

function buildInstrumentCatalog(instrument: ChordInstrument): {
  beginner: readonly ChordVoicing[];
  all: readonly ChordVoicing[];
} {
  const openMidi = OPEN_MIDI_BY_INSTRUMENT[instrument];
  const openVoicings: ChordVoicing[] = [];
  const beginner: ChordVoicing[] = [];

  if (instrument === "guitar") {
    for (const t of GUITAR_OPEN_TEMPLATES) {
      const root = getRootInfo(t.rootPc);
      const v = buildVoicing("guitar", openMidi, {
        id: t.beginnerId ?? `${root.key}:${t.type}:open`,
        rootPc: t.rootPc,
        type: t.type,
        shapeLabel: "Open",
        frets: t.frets,
        fingers: t.fingers,
        isBeginner: Boolean(t.beginnerId),
      });
      openVoicings.push(v);
      if (t.beginnerId) beginner.push(v);
    }
  } else if (instrument === "guitalele") {
    // Transpose all guitar open shapes +5 semitones (perfect fourth up)
    const beginnerMap = new Map<string, string>();
    for (const b of GUITALELE_BEGINNER_ORDER) {
      beginnerMap.set(`${b.guitarRootPc}:${b.type}`, b.id);
    }
    const byBeginnerId = new Map<string, ChordVoicing>();
    for (const t of GUITAR_OPEN_TEMPLATES) {
      const soundingPc = (t.rootPc + 5) % 12;
      const root = getRootInfo(soundingPc);
      const bId = beginnerMap.get(`${t.rootPc}:${t.type}`);
      const gName = t.guitarShapeName ?? "Open";
      const v = buildVoicing("guitalele", openMidi, {
        id: bId ?? `${root.key}:${t.type}:open`,
        rootPc: soundingPc,
        type: t.type,
        shapeLabel: `Open (${gName})`,
        subtitle: gName,
        frets: t.frets,
        fingers: t.fingers,
        isBeginner: Boolean(bId),
      });
      openVoicings.push(v);
      if (bId) byBeginnerId.set(bId, v);
    }
    for (const b of GUITALELE_BEGINNER_ORDER) {
      const v = byBeginnerId.get(b.id);
      if (v) beginner.push(v);
    }
  } else if (instrument === "ukulele") {
    for (const t of UKULELE_OPEN_TEMPLATES) {
      const root = getRootInfo(t.rootPc);
      const v = buildVoicing("ukulele", openMidi, {
        id: t.beginnerId ?? `${root.key}:${t.type}:open`,
        rootPc: t.rootPc,
        type: t.type,
        shapeLabel: "Open",
        frets: t.frets,
        fingers: t.fingers,
        isBeginner: Boolean(t.beginnerId),
      });
      openVoicings.push(v);
      if (t.beginnerId) beginner.push(v);
    }
  } else {
    for (const t of BARITONE_OPEN_TEMPLATES) {
      const root = getRootInfo(t.rootPc);
      const v = buildVoicing("baritone", openMidi, {
        id: t.beginnerId ?? `${root.key}:${t.type}:open`,
        rootPc: t.rootPc,
        type: t.type,
        shapeLabel: "Open",
        frets: t.frets,
        fingers: t.fingers,
        isBeginner: Boolean(t.beginnerId),
      });
      openVoicings.push(v);
      if (t.beginnerId) beginner.push(v);
    }
  }

  const all: ChordVoicing[] = [...openVoicings];
  const seenShapes = new Set(openVoicings.map((v) => `${v.rootPc}:${v.type}:${v.shape}`));

  for (const root of CHORD_ROOTS) {
    for (const typeInfo of CHORD_TYPES) {
      const t = typeInfo.id;
      const candidates: (ChordVoicing | null)[] = [];
      // New chord types (update 12) come entirely from the extra voicing list.
      if (!LEGACY_TYPES.has(t)) continue;

      if (instrument === "guitar" || instrument === "guitalele") {
        const eBase = instrument === "guitar" ? 4 : 9;
        const aBase = instrument === "guitar" ? 9 : 2;
        if (t !== "sus2") {
          candidates.push(
            buildMovableFor(instrument, openMidi, root.pc, t, {
              ...SIX_STRING_E_MOVABLE[t]!,
              baseRootPc: eBase,
            }),
          );
        }
        candidates.push(
          buildMovableFor(instrument, openMidi, root.pc, t, {
            ...SIX_STRING_A_MOVABLE[t]!,
            baseRootPc: aBase,
          }),
        );
      } else if (instrument === "ukulele") {
        if (t !== "sus2") {
          candidates.push(
            buildMovableFor(instrument, openMidi, root.pc, t, {
              ...FOUR_STRING_PRIMARY_MOVABLE[t]!,
              shapeKey: "a-barre",
              shapeName: "A-shape",
              baseRootPc: 9,
            }),
          );
        }
        candidates.push(
          buildMovableFor(instrument, openMidi, root.pc, t, {
            ...FOUR_STRING_SECONDARY_MOVABLE[t]!,
            shapeKey: "g-barre",
            shapeName: "G-shape",
            baseRootPc: 7,
          }),
        );
      } else {
        // baritone
        if (t !== "sus2") {
          candidates.push(
            buildMovableFor(instrument, openMidi, root.pc, t, {
              ...FOUR_STRING_PRIMARY_MOVABLE[t]!,
              shapeKey: "e-barre",
              shapeName: "E-shape",
              baseRootPc: 4,
            }),
          );
        }
        candidates.push(
          buildMovableFor(instrument, openMidi, root.pc, t, {
            ...FOUR_STRING_SECONDARY_MOVABLE[t]!,
            shapeKey: "d-barre",
            shapeName: "D-shape",
            baseRootPc: 2,
          }),
        );
      }

      for (const c of candidates) {
        if (!c) continue;
        const dedupeKey = `${c.rootPc}:${c.type}:${c.shape}`;
        if (seenShapes.has(dedupeKey)) continue;
        seenShapes.add(dedupeKey);
        all.push(c);
      }
    }
  }

  return { beginner, all };
}


const LEGACY_TYPES: ReadonlySet<ChordTypeId> = new Set<ChordTypeId>(["major", "m", "7", "m7", "maj7", "sus2", "sus4"]);

// ---------- Extra voicings (update 12) ----------

function fingersFor(frets: readonly (number | null)[]): {
  fingers: (number | null)[];
  barre?: { fret: number; fromIndex: number; toIndex: number };
} {
  const idx = frets.map((f, k) => (f === null ? -1 : k)).filter((k) => k >= 0);
  const fretted = frets.filter((f): f is number => f !== null && f > 0);
  const fingers: (number | null)[] = frets.map(() => null);
  if (fretted.length === 0) {
    return { fingers };
  }
  const minF = Math.min(...fretted);
  const atMin = idx.filter((k) => frets[k] === minF);
  let barre: { fret: number; fromIndex: number; toIndex: number } | undefined;
  if (atMin.length >= 2) {
    const a = atMin[0]!;
    const b = atMin[atMin.length - 1]!;
    let ok = true;
    for (let k = a; k <= b; k++) {
      const f = frets[k];
      if (f !== null && f !== undefined && f < minF) ok = false;
    }
    if (ok) barre = { fret: minF, fromIndex: a, toIndex: b };
  }
  const levels = [...new Set(fretted.filter((f) => !(barre && f === minF)))].sort((x, y) => x - y);
  let next = barre ? 2 : 1;
  const fingerByFret = new Map<number, number>();
  for (const f of levels) {
    fingerByFret.set(f, Math.min(4, next));
    next++;
  }
  for (const k of idx) {
    const f = frets[k]!;
    if (f === 0) continue;
    if (barre && f === minF && k >= barre.fromIndex && k <= barre.toIndex) {
      fingers[k] = 1;
    } else {
      fingers[k] = fingerByFret.get(f) ?? null;
    }
  }
  return barre ? { fingers, barre } : { fingers };
}

function addExtraVoicings(instrument: ChordInstrument, all: ChordVoicing[]): ChordVoicing[] {
  const openMidi = OPEN_MIDI_BY_INSTRUMENT[instrument];
  const out = [...all];
  const seen = new Set(all.map((v) => v.rootPc + ":" + v.type + ":" + v.shape));
  const ids = new Set(all.map((v) => v.id));
  for (const extra of EXTRA_VOICINGS) {
    if (extra.instrument !== instrument) continue;
    const root = getRootInfo(extra.rootPc);
    const shape = extra.frets.map((f) => (f === null ? "x" : f >= 10 ? "(" + f + ")" : String(f))).join("");
    const key = extra.rootPc + ":" + extra.type + ":" + shape;
    if (seen.has(key)) continue;
    seen.add(key);
    let id = root.key + ":" + extra.type + ":x" + extra.frets.map((f) => (f === null ? "x" : String(f))).join("-");
    while (ids.has(id)) id += "b";
    ids.add(id);
    const fg = fingersFor(extra.frets);
    const isOpen = extra.shapeLabel.startsWith("Open");
    let shapeLabel = extra.shapeLabel;
    let subtitle: string | undefined = isOpen ? undefined : extra.shapeLabel;
    if (instrument === "guitalele" && isOpen) {
      shapeLabel = extra.shapeLabel.replace(/^Open/, "Open position");
      subtitle = shapeLabel;
    }
    out.push(
      buildVoicing(instrument, openMidi, {
        id,
        rootPc: extra.rootPc,
        type: extra.type,
        shapeLabel,
        subtitle,
        frets: extra.frets,
        fingers: fg.fingers,
        barre: fg.barre ? { ...fg.barre, finger: 1 } : undefined,
      }),
    );
  }
  return out;
}

const guitarBuilt = buildInstrumentCatalog("guitar");
const ukuleleBuilt = buildInstrumentCatalog("ukulele");
const baritoneBuilt = buildInstrumentCatalog("baritone");
const guitaleleBuilt = buildInstrumentCatalog("guitalele");

/** The 8 default beginner chords per instrument. */
export const GUITAR_CHORDS: readonly ChordVoicing[] = guitarBuilt.beginner;
export const UKULELE_CHORDS: readonly ChordVoicing[] = ukuleleBuilt.beginner;
export const BARITONE_CHORDS: readonly ChordVoicing[] = baritoneBuilt.beginner;
export const GUITALELE_CHORDS: readonly ChordVoicing[] = guitaleleBuilt.beginner;

export const CHORDS_BY_INSTRUMENT: Record<ChordInstrument, readonly ChordVoicing[]> = {
  guitar: GUITAR_CHORDS,
  ukulele: UKULELE_CHORDS,
  baritone: BARITONE_CHORDS,
  guitalele: GUITALELE_CHORDS,
};

/** Full curated catalog (open + movable barre voicings) per instrument. */
export const ALL_CHORDS_BY_INSTRUMENT: Record<ChordInstrument, readonly ChordVoicing[]> = {
  guitar: addExtraVoicings("guitar", [...guitarBuilt.all]),
  ukulele: addExtraVoicings("ukulele", [...ukuleleBuilt.all]),
  baritone: addExtraVoicings("baritone", [...baritoneBuilt.all]),
  guitalele: addExtraVoicings("guitalele", [...guitaleleBuilt.all]),
};

export function getChord(instrument: ChordInstrument, id: string): ChordVoicing | undefined {
  return ALL_CHORDS_BY_INSTRUMENT[instrument].find((c) => c.id === id);
}

export function getVoicingsFor(
  instrument: ChordInstrument,
  rootPc: number,
  type: ChordTypeId,
): readonly ChordVoicing[] {
  const norm = ((rootPc % 12) + 12) % 12;
  return ALL_CHORDS_BY_INSTRUMENT[instrument].filter(
    (c) => c.rootPc === norm && c.type === type,
  );
}
