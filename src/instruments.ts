import {
  BASS_STRINGS,
  STANDARD_STRINGS,
  UKULELE_STRINGS,
  type TunerString,
} from "./pitch/notes";
import {
  ANALYSIS_BUFFER_SIZE,
  BASS_BUFFER_SIZE,
  BASS_MAX_FREQUENCY,
  BASS_MIN_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
} from "./pitch/detect";

export type InstrumentId =
  | "acoustic-guitar"
  | "electric-guitar"
  | "classical-guitar"
  | "bass-guitar"
  | "ukulele";

export interface InstrumentConfig {
  id: InstrumentId;
  strings: readonly TunerString[];
  foldIndexes: ReadonlySet<number>;
  idlePrompt: string;
  pickerLabel: string;
  minFrequency: number;
  maxFrequency: number;
  bufferSize: number;
  highpassHz: number;
  lowpassHz: number;
}

export const GUITAR_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BASS_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2, 3]);

const GUITAR_DETECTION = {
  minFrequency: DEFAULT_MIN_FREQUENCY,
  maxFrequency: DEFAULT_MAX_FREQUENCY,
  bufferSize: ANALYSIS_BUFFER_SIZE,
  highpassHz: 55,
  lowpassHz: 1200,
} as const;

export const INSTRUMENTS: Record<InstrumentId, InstrumentConfig> = {
  "acoustic-guitar": {
    id: "acoustic-guitar",
    strings: STANDARD_STRINGS,
    foldIndexes: GUITAR_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your guitar",
    pickerLabel: "Guitar strings",
    ...GUITAR_DETECTION,
  },
  "electric-guitar": {
    id: "electric-guitar",
    strings: STANDARD_STRINGS,
    foldIndexes: GUITAR_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your electric guitar",
    pickerLabel: "Guitar strings",
    ...GUITAR_DETECTION,
  },
  "classical-guitar": {
    id: "classical-guitar",
    strings: STANDARD_STRINGS,
    foldIndexes: GUITAR_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your classical guitar",
    pickerLabel: "Guitar strings",
    ...GUITAR_DETECTION,
  },
  "bass-guitar": {
    id: "bass-guitar",
    strings: BASS_STRINGS,
    foldIndexes: BASS_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your bass",
    pickerLabel: "Bass strings",
    minFrequency: BASS_MIN_FREQUENCY,
    maxFrequency: BASS_MAX_FREQUENCY,
    bufferSize: BASS_BUFFER_SIZE,
    highpassHz: 22,
    lowpassHz: 1200,
  },
  ukulele: {
    id: "ukulele",
    strings: UKULELE_STRINGS,
    foldIndexes: UKULELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your ukulele",
    pickerLabel: "Ukulele strings",
    ...GUITAR_DETECTION,
  },
};

export function instrumentFromId(value: string | undefined): InstrumentConfig {
  if (value && value in INSTRUMENTS) {
    return INSTRUMENTS[value as InstrumentId];
  }
  return INSTRUMENTS["acoustic-guitar"];
}
