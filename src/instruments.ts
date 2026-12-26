import {
  BANJO_STRINGS,
  BARITONE_STRINGS,
  BASS_STRINGS,
  BOUZOUKI_STRINGS,
  CELLO_STRINGS,
  FIVE_STRING_BASS_STRINGS,
  GUITALELE_STRINGS,
  KALIMBA_STRINGS,
  MANDOLIN_STRINGS,
  SEVEN_STRING_STRINGS,
  STANDARD_STRINGS,
  TENOR_BANJO_STRINGS,
  TWELVE_STRING_STRINGS,
  UKULELE_STRINGS,
  VIOLA_STRINGS,
  VIOLIN_STRINGS,
  type TuneCalloutStyle,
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
  CHROMATIC_BUFFER_SIZE,
  CHROMATIC_HIGHPASS_HZ,
  CHROMATIC_LOWPASS_HZ,
  CHROMATIC_MAX_FREQUENCY,
  CHROMATIC_MIN_FREQUENCY,
  FIVE_STRING_BASS_BUFFER_SIZE,
  FIVE_STRING_BASS_MIN_FREQUENCY,
  KALIMBA_HIGHPASS_HZ,
  KALIMBA_LOWPASS_HZ,
  KALIMBA_MAX_FREQUENCY,
  KALIMBA_MIN_FREQUENCY,
  LOW_B_BUFFER_SIZE,
  LOW_B_MIN_FREQUENCY,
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
  | "twelve-string-guitar"
  | "seven-string-guitar"
  | "baritone-guitar"
  | "five-string-bass"
  | "ukulele"
  | "guitalele"
  | "kalimba"
  | "violin"
  | "viola"
  | "cello"
  | "double-bass"
  | "mandolin"
  | "banjo"
  | "tenor-banjo"
  | "bouzouki"
  | "chromatic";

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
  chromatic?: boolean;
  calloutStyle?: TuneCalloutStyle;
}

export const GUITAR_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const GUITALELE_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const KALIMBA_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BASS_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2, 3]);
export const VIOLIN_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const VIOLA_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const CELLO_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1]);
export const MANDOLIN_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BANJO_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const TENOR_BANJO_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BOUZOUKI_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1]);
export const TWELVE_STRING_FOLD_INDEXES: ReadonlySet<number> = GUITAR_FOLD_INDEXES;
export const SEVEN_STRING_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2, 3]);
export const BARITONE_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const FIVE_STRING_BASS_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2, 3, 4]);
export const CHROMATIC_FOLD_INDEXES: ReadonlySet<number> = new Set();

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

const LOW_B_DETECTION = {
  minFrequency: LOW_B_MIN_FREQUENCY,
  maxFrequency: DEFAULT_MAX_FREQUENCY,
  bufferSize: LOW_B_BUFFER_SIZE,
  highpassHz: 32,
  lowpassHz: 1200,
} as const;

const FIVE_STRING_BASS_DETECTION = {
  minFrequency: FIVE_STRING_BASS_MIN_FREQUENCY,
  maxFrequency: BASS_MAX_FREQUENCY,
  bufferSize: FIVE_STRING_BASS_BUFFER_SIZE,
  highpassHz: 18,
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
  "twelve-string-guitar": {
    id: "twelve-string-guitar",
    strings: TWELVE_STRING_STRINGS,
    foldIndexes: TWELVE_STRING_FOLD_INDEXES,
    idlePrompt: "Select a course above, then pluck it on your 12-string guitar",
    pickerLabel: "12-string guitar courses",
    ...GUITAR_DETECTION,
  },
  "seven-string-guitar": {
    id: "seven-string-guitar",
    strings: SEVEN_STRING_STRINGS,
    foldIndexes: SEVEN_STRING_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your 7-string guitar",
    pickerLabel: "7-string guitar strings",
    ...LOW_B_DETECTION,
  },
  "baritone-guitar": {
    id: "baritone-guitar",
    strings: BARITONE_STRINGS,
    foldIndexes: BARITONE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your baritone guitar",
    pickerLabel: "Baritone guitar strings",
    ...LOW_B_DETECTION,
  },
  "five-string-bass": {
    id: "five-string-bass",
    strings: FIVE_STRING_BASS_STRINGS,
    foldIndexes: FIVE_STRING_BASS_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your 5-string bass",
    pickerLabel: "5-string bass strings",
    ...FIVE_STRING_BASS_DETECTION,
  },
  kalimba: {
    id: "kalimba",
    strings: KALIMBA_STRINGS,
    foldIndexes: KALIMBA_FOLD_INDEXES,
    idlePrompt: "Select a tine above or below, then pluck it on your kalimba",
    pickerLabel: "Kalimba tines",
    minFrequency: KALIMBA_MIN_FREQUENCY,
    maxFrequency: KALIMBA_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: KALIMBA_HIGHPASS_HZ,
    lowpassHz: KALIMBA_LOWPASS_HZ,
    calloutStyle: "tine",
  },
  guitalele: {
    id: "guitalele",
    strings: GUITALELE_STRINGS,
    foldIndexes: GUITALELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your guitalele",
    pickerLabel: "Guitalele strings",
    ...GUITAR_DETECTION,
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
  chromatic: {
    id: "chromatic",
    strings: [],
    foldIndexes: CHROMATIC_FOLD_INDEXES,
    idlePrompt: "Tap Start, then play or sing any note",
    pickerLabel: "Chromatic tuner",
    minFrequency: CHROMATIC_MIN_FREQUENCY,
    maxFrequency: CHROMATIC_MAX_FREQUENCY,
    bufferSize: CHROMATIC_BUFFER_SIZE,
    highpassHz: CHROMATIC_HIGHPASS_HZ,
    lowpassHz: CHROMATIC_LOWPASS_HZ,
    chromatic: true,
  },
};

export function instrumentFromId(value: string | undefined): InstrumentConfig {
  if (value && value in INSTRUMENTS) {
    return INSTRUMENTS[value as InstrumentId];
  }
  return INSTRUMENTS["acoustic-guitar"];
}
