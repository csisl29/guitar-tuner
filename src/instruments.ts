import {
  BARITONE_UKULELE_STRINGS,
  GUITALELE_STRINGS,
  GUZHENG_STRINGS,
  KALIMBA_STRINGS,
  LYRE_HARP_STRINGS,
  STANDARD_STRINGS,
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
  KALIMBA_HIGHPASS_HZ,
  KALIMBA_LOWPASS_HZ,
  KALIMBA_MAX_FREQUENCY,
  KALIMBA_MIN_FREQUENCY,
  LYRE_HARP_HIGHPASS_HZ,
  LYRE_HARP_LOWPASS_HZ,
  LYRE_HARP_MAX_FREQUENCY,
  LYRE_HARP_MIN_FREQUENCY,
  GUZHENG_BUFFER_SIZE,
  GUZHENG_HIGHPASS_HZ,
  GUZHENG_LOWPASS_HZ,
  GUZHENG_MAX_FREQUENCY,
  GUZHENG_MIN_FREQUENCY,
} from "./pitch/detect";

export type InstrumentId =
  | "acoustic-guitar"
  | "baritone-ukulele"
  | "guitalele"
  | "lyre-harp"
  | "guzheng"
  | "kalimba"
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
export const BARITONE_UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const LYRE_HARP_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const GUZHENG_FOLD_INDEXES: ReadonlySet<number> = new Set();
export const KALIMBA_FOLD_INDEXES: ReadonlySet<number> = new Set();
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
  "lyre-harp": {
    id: "lyre-harp",
    strings: LYRE_HARP_STRINGS,
    foldIndexes: LYRE_HARP_FOLD_INDEXES,
    idlePrompt: "Select a string above or below, then pluck it on your lyre harp",
    pickerLabel: "Lyre harp strings",
    minFrequency: LYRE_HARP_MIN_FREQUENCY,
    maxFrequency: LYRE_HARP_MAX_FREQUENCY,
    bufferSize: ANALYSIS_BUFFER_SIZE,
    highpassHz: LYRE_HARP_HIGHPASS_HZ,
    lowpassHz: LYRE_HARP_LOWPASS_HZ,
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
  guzheng: {
    id: "guzheng",
    strings: GUZHENG_STRINGS,
    foldIndexes: GUZHENG_FOLD_INDEXES,
    idlePrompt: "Select a string above or below, then pluck it on your guzheng",
    pickerLabel: "Guzheng strings",
    minFrequency: GUZHENG_MIN_FREQUENCY,
    maxFrequency: GUZHENG_MAX_FREQUENCY,
    bufferSize: GUZHENG_BUFFER_SIZE,
    highpassHz: GUZHENG_HIGHPASS_HZ,
    lowpassHz: GUZHENG_LOWPASS_HZ,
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
