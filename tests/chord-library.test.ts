import { describe, expect, it } from "vitest";
import {
  ALL_CHORDS_BY_INSTRUMENT,
  CHORDS_BY_INSTRUMENT,
  CHORD_ROOTS,
  CHORD_TYPES,
  getChord,
  getTypeInfo,
  getVoicingsFor,
  type ChordInstrument,
  type ChordVoicing,
} from "../src/chords/catalog";
import {
  analyzeChordSpectrum,
  areNearIdenticalChords,
  heardNotesFitChord,
} from "../src/chords/analyze";
import { synthChordWaveform, waveformToSpectrum } from "./chord-synth";

const INSTRUMENTS: ChordInstrument[] = ["guitar", "ukulele", "baritone", "guitalele"];
const SR = 48000;
const FFT = 16384;

function soundingCount(v: ChordVoicing): number {
  return v.strings.filter((s) => s.fret !== null).length;
}

describe("update 12 chord library", () => {
  it("offers 17 chord types, keeping the original seven first", () => {
    expect(CHORD_TYPES.map((t) => t.id)).toEqual([
      "major", "m", "7", "m7", "maj7", "sus2", "sus4",
      "5", "6", "m6", "9", "add9", "dim", "dim7", "aug", "7sus4", "m7b5",
    ]);
    expect(getTypeInfo("m7b5").suffix).toBe("m7♭5");
    expect(getTypeInfo("5").intervals).toEqual([0, 7]);
    expect(getTypeInfo("dim7").intervals).toEqual([0, 3, 6, 9]);
    expect(getTypeInfo("aug").intervals).toEqual([0, 4, 8]);
  });

  it("still shows only the 8 beginner chips on each instrument", () => {
    for (const inst of INSTRUMENTS) {
      expect(CHORDS_BY_INSTRUMENT[inst]).toHaveLength(8);
      for (const c of CHORDS_BY_INSTRUMENT[inst]) expect(c.isBeginner).toBe(true);
    }
  });

  it("has at least one voicing for every root and type, and several positions for most chords", () => {
    for (const inst of INSTRUMENTS) {
      let withThree = 0;
      let combos = 0;
      for (const root of CHORD_ROOTS) {
        for (const type of CHORD_TYPES) {
          const vs = getVoicingsFor(inst, root.pc, type.id);
          expect(vs.length, inst + " " + root.name + type.suffix).toBeGreaterThan(0);
          combos++;
          if (vs.length >= 3) withThree++;
        }
      }
      expect(combos).toBe(12 * 17);
      expect(withThree / combos, inst).toBeGreaterThan(0.9);
    }
  });

  it("follows the documented voicing rules for every voicing", () => {
    const noThird = new Set(["5", "sus2", "sus4", "7sus4"]);
    for (const inst of INSTRUMENTS) {
      const fourString = inst === "ukulele" || inst === "baritone";
      for (const v of ALL_CHORDS_BY_INSTRUMENT[inst]) {
        const label = inst + ":" + v.id + " (" + v.shape + ")";
        const intervals = getTypeInfo(v.type).intervals;
        const tones = new Set(intervals.map((iv) => (v.rootPc + iv) % 12));
        const pcs = new Set(v.pitchClasses);
        for (const pc of pcs) expect(tones.has(pc), label + " extra note").toBe(true);
        expect(pcs.has(v.rootPc), label + " root").toBe(true);
        if (!noThird.has(v.type)) {
          const third = (v.rootPc + (intervals.includes(3) ? 3 : 4)) % 12;
          expect(pcs.has(third), label + " third").toBe(true);
        }
        const fifth = (v.rootPc + 7) % 12;
        for (const tone of tones) {
          if (pcs.has(tone)) continue;
          const allowed = v.type === "9" && fourString && tone === fifth;
          expect(allowed, label + " missing tone " + tone).toBe(true);
        }
        if (v.type === "5") {
          const n = soundingCount(v);
          expect(n, label).toBeGreaterThanOrEqual(2);
          expect(n, label).toBeLessThanOrEqual(inst === "guitar" || inst === "guitalele" ? 3 : 4);
        }
        const fretted = v.strings.map((s) => s.fret).filter((f): f is number => f !== null && f > 0);
        if (fretted.length > 0) {
          const span = Math.max(...fretted) - Math.min(...fretted);
          expect(span, label).toBeLessThanOrEqual(Math.min(...fretted) >= 7 ? 5 : 4);
          if (v.strings.some((s) => s.fret === 0)) {
            expect(Math.max(...fretted), label + " open strings with high frets").toBeLessThanOrEqual(4);
          }
        }
        // No muted string between sounding strings (new voicings only; the older
        // E-shape maj7 barre 8x998x deliberately mutes the 5th string).
        if (!/:x[\dx-]+$/.test(v.id)) continue;
        const idx = v.strings.map((s, i) => (s.fret === null ? -1 : i)).filter((i) => i >= 0);
        for (let i = idx[0]!; i <= idx[idx.length - 1]!; i++) {
          expect(v.strings[i]!.fret, label + " inner mute").not.toBeNull();
        }
      }
    }
  });

  it("has no duplicate voicings, ids or shape labels within a chord", () => {
    for (const inst of INSTRUMENTS) {
      const ids = new Set<string>();
      for (const v of ALL_CHORDS_BY_INSTRUMENT[inst]) {
        expect(ids.has(v.id), inst + " duplicate id " + v.id).toBe(false);
        ids.add(v.id);
      }
      for (const root of CHORD_ROOTS) {
        for (const type of CHORD_TYPES) {
          const vs = getVoicingsFor(inst, root.pc, type.id);
          const shapes = vs.map((v) => v.shape);
          expect(new Set(shapes).size, inst + " " + root.key + type.id).toBe(shapes.length);
          const labels = vs.map((v) => v.shapeLabel);
          expect(new Set(labels).size, inst + " " + root.key + type.id + " labels " + labels.join(", ")).toBe(labels.length);
        }
      }
    }
  });

  it("labels up-the-neck positions with a shape name and fret", () => {
    const c5 = getVoicingsFor("guitar", 0, "5");
    expect(c5.some((v) => /^(E|A|D|C|G)-shape · \d+fr$/.test(v.shapeLabel))).toBe(true);
    const gMajor = getVoicingsFor("guitar", 0, "major").map((v) => v.shapeLabel);
    expect(gMajor).toContain("G-shape · 8fr");
  });

  it("includes movable C, A, G, E and D shapes across the guitar library", () => {
    const labels = new Set<string>();
    for (const v of ALL_CHORDS_BY_INSTRUMENT.guitar) {
      const m = v.shapeLabel.match(/^([EADCG])-shape/);
      if (m) labels.add(m[1]!);
    }
    expect([...labels].sort()).toEqual(["A", "C", "D", "E", "G"]);
  });
});

describe("update 12 listener behaviour", () => {
  function spectrumOf(chord: ChordVoicing, omitStrings: number[] = []): Float32Array {
    return waveformToSpectrum(synthChordWaveform(chord, { sampleRate: SR, omitStrings }), SR, FFT);
  }

  it("checks power chords with muted strings and reports muted strings as muted", () => {
    const a5 = getVoicingsFor("guitar", 9, "5").find((v) => v.shape === "x022xx")!;
    expect(a5).toBeDefined();
    const res = analyzeChordSpectrum(spectrumOf(a5), SR, FFT, a5);
    expect(res.verdict).toBe("clean");
    expect(res.strings.filter((s) => s.status === "muted")).toHaveLength(3);
    expect(res.expectedCount).toBe(3);

    const e5 = getVoicingsFor("guitar", 4, "5").find((v) => v.shape === "022xxx")!;
    expect(analyzeChordSpectrum(spectrumOf(e5), SR, FFT, e5).verdict).toBe("clean");
  });

  it("recognises new chord types cleanly on every instrument", () => {
    for (const inst of INSTRUMENTS) {
      for (const type of ["6", "m6", "9", "add9", "dim", "dim7", "aug", "7sus4", "m7b5", "5"] as const) {
        const v = getVoicingsFor(inst, 0, type)[0] ?? getVoicingsFor(inst, 7, type)[0]!;
        const res = analyzeChordSpectrum(spectrumOf(v), SR, FFT, v);
        expect(res.verdict, inst + " " + v.id + " " + v.shape).toBe("clean");
      }
    }
  });

  it("treats symmetric and inversion families as near-identical", () => {
    const c6 = getVoicingsFor("guitar", 0, "6")[0]!;
    const am7 = getVoicingsFor("guitar", 9, "m7")[0]!;
    expect(areNearIdenticalChords(c6, am7)).toBe(true);
    const cdim7 = getVoicingsFor("guitar", 0, "dim7")[0]!;
    const ebdim7 = getVoicingsFor("guitar", 3, "dim7")[0]!;
    expect(areNearIdenticalChords(cdim7, ebdim7)).toBe(true);
    const caug = getVoicingsFor("guitar", 0, "aug")[0]!;
    const eaug = getVoicingsFor("guitar", 4, "aug")[0]!;
    expect(areNearIdenticalChords(caug, eaug)).toBe(true);
    const cadd9 = getVoicingsFor("guitar", 0, "add9")[0]!;
    const csus2 = getVoicingsFor("guitar", 0, "sus2")[0]!;
    expect(areNearIdenticalChords(cadd9, csus2)).toBe(true);
    const c5 = getVoicingsFor("guitar", 0, "5")[0]!;
    expect(areNearIdenticalChords(c5, getChord("guitar", "C")!)).toBe(true);
    expect(areNearIdenticalChords(getChord("guitar", "C")!, getChord("guitar", "G")!)).toBe(false);
  });

  it("never calls a wrong chord when the heard notes fit the selected chord", () => {
    const catalog = ALL_CHORDS_BY_INSTRUMENT.guitar;
    const cases: [ChordVoicing, ChordVoicing][] = [
      [getVoicingsFor("guitar", 0, "6")[0]!, getVoicingsFor("guitar", 9, "m7")[0]!],
      [getVoicingsFor("guitar", 9, "m7")[0]!, getVoicingsFor("guitar", 0, "6")[0]!],
      [getVoicingsFor("guitar", 0, "dim7")[0]!, getVoicingsFor("guitar", 3, "dim7")[0]!],
      [getVoicingsFor("guitar", 0, "aug")[0]!, getVoicingsFor("guitar", 4, "aug")[0]!],
      [getVoicingsFor("guitar", 0, "sus2")[0]!, getVoicingsFor("guitar", 0, "add9")[0]!],
      [getChord("guitar", "C")!, getVoicingsFor("guitar", 0, "5")[0]!],
    ];
    for (const [target, played] of cases) {
      const res = analyzeChordSpectrum(spectrumOf(played), SR, FFT, target, catalog);
      expect(res.wrongChord, target.id + " played " + played.id).toBeNull();
      expect(res.verdict, target.id + " played " + played.id).not.toBe("wrong-chord");
    }
    // A missing string on a correctly played chord still fits the chord.
    const c6 = getVoicingsFor("guitar", 0, "6")[0]!;
    const playedString = c6.strings.find((s) => s.fret !== null)!;
    const res = analyzeChordSpectrum(spectrumOf(c6, [playedString.stringNumber]), SR, FFT, c6, catalog);
    expect(res.wrongChord).toBeNull();
  });

  it("still flags a clearly different chord", () => {
    const res = analyzeChordSpectrum(
      spectrumOf(getChord("guitar", "G")!),
      SR,
      FFT,
      getChord("guitar", "C")!,
      ALL_CHORDS_BY_INSTRUMENT.guitar,
    );
    expect(res.verdict).toBe("wrong-chord");
  });

  it("heardNotesFitChord needs at least two chord tones and no foreign notes", () => {
    const c = getChord("guitar", "C")!; // C E G
    const chroma = new Array<number>(12).fill(0);
    chroma[0] = 0.7;
    chroma[7] = 0.7;
    expect(heardNotesFitChord(chroma, c)).toBe(true);
    chroma[4] = 0.6;
    expect(heardNotesFitChord(chroma, c)).toBe(true);
    chroma[9] = 0.5;
    expect(heardNotesFitChord(chroma, c)).toBe(false);
    const single = new Array<number>(12).fill(0);
    single[0] = 1;
    expect(heardNotesFitChord(single, c)).toBe(false);
  });
});
