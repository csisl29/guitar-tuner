import {
  BARITONE_UKULELE_STRINGS,
  GUITALELE_STRINGS,
  STANDARD_STRINGS,
  UKULELE_STRINGS,
  type TuneCalloutStyle,
  type TunerString,
} from "./pitch/notes";
import {
  ANALYSIS_BUFFER_SIZE,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  CHROMATIC_BUFFER_SIZE,
  CHROMATIC_HIGHPASS_HZ,
  CHROMATIC_LOWPASS_HZ,
  CHROMATIC_MAX_FREQUENCY,
  CHROMATIC_MIN_FREQUENCY,
} from "./pitch/detect";

export type InstrumentId =
  | "acoustic-guitar"
  | "ukulele"
  | "baritone-ukulele"
  | "guitalele"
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
export const GUITALELE_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const BARITONE_UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const CHROMATIC_FOLD_INDEXES: ReadonlySet<number> = new Set();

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
  ukulele: {
    id: "ukulele",
    strings: UKULELE_STRINGS,
    foldIndexes: UKULELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your ukulele",
    pickerLabel: "Ukulele strings",
    ...GUITAR_DETECTION,
  },
  guitalele: {
    id: "guitalele",
    strings: GUITALELE_STRINGS,
    foldIndexes: GUITALELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your guitalele",
    pickerLabel: "Guitalele strings",
    ...GUITAR_DETECTION,
  },
  "baritone-ukulele": {
    id: "baritone-ukulele",
    strings: BARITONE_UKULELE_STRINGS,
    foldIndexes: BARITONE_UKULELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your baritone ukulele",
    pickerLabel: "Baritone ukulele strings",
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
