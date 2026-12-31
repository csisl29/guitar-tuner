import { type ChordInstrument, getChord } from "./catalog";

const PREFIX = "adfreetuner:chord:";

export function chordStorageKey(instrument: ChordInstrument): string {
  return PREFIX + instrument;
}

export function loadSavedChordId(
  instrument: ChordInstrument,
  storage: Pick<Storage, "getItem"> | undefined = defaultStorage(),
): string | null {
  if (!storage) return null;
  try {
    const value = storage.getItem(chordStorageKey(instrument));
    if (value && getChord(instrument, value)) {
      return value;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveChordId(
  instrument: ChordInstrument,
  chordId: string,
  storage: Pick<Storage, "setItem"> | undefined = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(chordStorageKey(instrument), chordId);
  } catch {
    // Private browsing or disabled storage: ignore quietly.
  }
}

function defaultStorage(): Storage | undefined {
  try {
    return typeof localStorage !== "undefined" ? localStorage : undefined;
  } catch {
    return undefined;
  }
}
