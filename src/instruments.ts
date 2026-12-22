import {
  BANJO_STRINGS,
  BASS_STRINGS,
  BOUZOUKI_STRINGS,
  CELLO_STRINGS,
  MANDOLIN_STRINGS,
  STANDARD_STRINGS,
  TENOR_BANJO_STRINGS,
  UKULELE_STRINGS,
  VIOLA_STRINGS,
  VIOLIN_STRINGS,
  type TunerString,
} from "./pitch/notes";
import {
  ANALYSIS_BUFFER_SIZE,
  BASS_BUFFER_SIZE,
  BASS_MAX_FREQUENCY,
  BASS_MIN_FREQUENCY,
  CELLO_BUFFER_SIZE,
  CELLO_MAX_FREQUENCY,
  CELLO_MIN_FREQUENCY,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  VIOLA_MAX_FREQUENCY,
  VIOLA_MIN_FREQUENCY,
  VIOLIN_MAX_FREQUENCY,
  VIOLIN_MIN_FREQUENCY,
} from "./pitch/detect";

export type InstrumentId =
  | "acoustic-guitar"
  | "electric-guitar"
  | "classical-guitar"
  | "bass-guitar"
  | "ukulele"
  | "violin"
  | "viola"
  | "cello"
  | "double-bass"
  | "mandolin"
  | "banjo"
  | "tenor-banjo"
  | "bouzouki";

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
export const VIOLIN_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const VIOLA_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const CELLO_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1]);
export const MANDOLIN_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BANJO_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const TENOR_BANJO_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BOUZOUKI_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1]);

const GUITAR_DETECTION = {
  minFrequency: DEFAULT_MIN_FREQUENCY,
  maxFrequency: DEFAULT_MAX_FREQUENCY,
  bufferSize: ANALYSIS_BUFFER_SIZE,
  highpassHz: 55,
  lowpassHz: 1200,
} as const;

const BASS_DETECTION = {
  minFrequency: BASS_MIN_FREQUENCY,
  maxFrequency: BASS_MAX_FREQUENCY,
  bufferSize: BASS_BUFFER_SIZE,
  highpassHz: 22,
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
    ...BASS_DETECTION,
  },
  ukulele: {
    id: "ukulele",
    strings: UKULELE_STRINGS,
    foldIndexes: UKULELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your ukulele",
    pickerLabel: "Ukulele strings",
    ...GUITAR_DETECTION,
  },
  violin: {
    id: "violin",
    strings: VIOLIN_STRINGS,
    foldIndexes: VIOLIN_FOLD_INDEXES,
    idlePrompt: "Select a string above, then bow or pluck it on your violin",
    pickerLabel: "Violin strings",
    minFrequency: VIOLIN_MIN_FREQUENCY,
    maxFrequency: VIOLIN_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: 55,
    lowpassHz: 1200,
  },
  viola: {
    id: "viola",
    strings: VIOLA_STRINGS,
    foldIndexes: VIOLA_FOLD_INDEXES,
    idlePrompt: "Select a string above, then bow or pluck it on your viola",
    pickerLabel: "Viola strings",
    minFrequency: VIOLA_MIN_FREQUENCY,
    maxFrequency: VIOLA_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: 55,
    lowpassHz: 1200,
  },
  cello: {
    id: "cello",
    strings: CELLO_STRINGS,
    foldIndexes: CELLO_FOLD_INDEXES,
    idlePrompt: "Select a string above, then bow or pluck it on your cello",
    pickerLabel: "Cello strings",
    minFrequency: CELLO_MIN_FREQUENCY,
    maxFrequency: CELLO_MAX_FREQUENCY,
    bufferSize: CELLO_BUFFER_SIZE,
    highpassHz: 32,
    lowpassHz: 1200,
  },
  "double-bass": {
    id: "double-bass",
    strings: BASS_STRINGS,
    foldIndexes: BASS_FOLD_INDEXES,
    idlePrompt: "Select a string above, then bow or pluck it on your double bass",
    pickerLabel: "Double bass strings",
    ...BASS_DETECTION,
  },
  mandolin: {
    id: "mandolin",
    strings: MANDOLIN_STRINGS,
    foldIndexes: MANDOLIN_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your mandolin",
    pickerLabel: "Mandolin strings",
    minFrequency: VIOLIN_MIN_FREQUENCY,
    maxFrequency: VIOLIN_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: 55,
    lowpassHz: 1200,
  },
  banjo: {
    id: "banjo",
    strings: BANJO_STRINGS,
    foldIndexes: BANJO_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your banjo",
    pickerLabel: "Banjo strings",
    ...GUITAR_DETECTION,
  },
  "tenor-banjo": {
    id: "tenor-banjo",
    strings: TENOR_BANJO_STRINGS,
    foldIndexes: TENOR_BANJO_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your tenor banjo",
    pickerLabel: "Tenor banjo strings",
    minFrequency: VIOLA_MIN_FREQUENCY,
    maxFrequency: VIOLA_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: 55,
    lowpassHz: 1200,
  },
  bouzouki: {
    id: "bouzouki",
    strings: BOUZOUKI_STRINGS,
    foldIndexes: BOUZOUKI_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your bouzouki",
    pickerLabel: "Bouzouki strings",
    ...GUITAR_DETECTION,
  },
};

export function instrumentFromId(value: string | undefined): InstrumentConfig {
  if (value && value in INSTRUMENTS) {
    return INSTRUMENTS[value as InstrumentId];
  }
  return INSTRUMENTS["acoustic-guitar"];
}
