import {
  STANDARD_STRINGS,
  UKULELE_STRINGS,
  type TunerString,
} from "./pitch/notes";

export type InstrumentId = "acoustic-guitar" | "ukulele";

export interface InstrumentConfig {
  id: InstrumentId;
  strings: readonly TunerString[];
  foldIndexes: ReadonlySet<number>;
  idlePrompt: string;
  pickerLabel: string;
}

export const GUITAR_FOLD_INDEXES: ReadonlySet<number> = new Set([0, 1, 2]);
export const UKULELE_FOLD_INDEXES: ReadonlySet<number> = new Set();

export const INSTRUMENTS: Record<InstrumentId, InstrumentConfig> = {
  "acoustic-guitar": {
    id: "acoustic-guitar",
    strings: STANDARD_STRINGS,
    foldIndexes: GUITAR_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your guitar",
    pickerLabel: "Guitar strings",
  },
  ukulele: {
    id: "ukulele",
    strings: UKULELE_STRINGS,
    foldIndexes: UKULELE_FOLD_INDEXES,
    idlePrompt: "Select a string above, then pluck it on your ukulele",
    pickerLabel: "Ukulele strings",
  },
};

export function instrumentFromId(value: string | undefined): InstrumentConfig {
  if (value === "ukulele") {
    return INSTRUMENTS.ukulele;
  }
  return INSTRUMENTS["acoustic-guitar"];
}
