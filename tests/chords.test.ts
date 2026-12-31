import { describe, expect, it } from "vitest";
import {
  ALL_CHORDS_BY_INSTRUMENT,
  BARITONE_CHORDS,
  CHORD_ROOTS,
  CHORD_TYPES,
  GUITALELE_CHORDS,
  GUITAR_CHORDS,
  UKULELE_CHORDS,
  getChord,
  getTypeInfo,
  getVoicingsFor,
  type ChordInstrument,
  type ChordVoicing,
} from "../src/chords/catalog";
import {
  CHORD_THRESHOLDS,
  analyzeChordFrames,
  analyzeChordSpectrum,
  areNearIdenticalChords,
  createStrumHistory,
} from "../src/chords/analyze";
import { renderChordDiagramSvg } from "../src/chords/diagram";
import { chordStorageKey, loadSavedChordId, saveChordId } from "../src/chords/storage";
import { synthChordWaveform, synthPluckedString, waveformToSpectrum } from "./chord-synth";
import guitarChordsHtml from "../guitar/chords/index.html?raw";
import ukuleleChordsHtml from "../ukulele/chords/index.html?raw";
import baritoneChordsHtml from "../baritoneukulele/chords/index.html?raw";
import guitaleleChordsHtml from "../guitalele/chords/index.html?raw";
import homeHtml from "../index.html?raw";
import guitarHtml from "../guitar/index.html?raw";
import ukuleleHtml from "../ukulele/index.html?raw";
import baritoneHtml from "../baritoneukulele/index.html?raw";
import guitaleleHtml from "../guitalele/index.html?raw";
import sitemap from "../public/sitemap.xml?raw";
import swJs from "../public/sw.js?raw";

function phoneMicFilter(samples: Float32Array, cutoffHz = 240, sr = 48000): Float32Array {
  let out = samples;
  for (let pass = 0; pass < 2; pass++) {
    const rc = 1 / (2 * Math.PI * cutoffHz);
    const dt = 1 / sr;
    const alpha = rc / (rc + dt);
    const next = new Float32Array(out.length);
    let prevIn = 0;
    let prevOut = 0;
    for (let i = 0; i < out.length; i++) {
      const x = out[i]!;
      const y = alpha * (prevOut + x - prevIn);
      next[i] = y;
      prevIn = x;
      prevOut = y;
    }
    out = next;
  }
  return out;
}

function synthFastDecayChord(
  chord: ChordVoicing,
  sr = 48000,
  noiseLevel = 0.01,
  omitStrings: number[] = [],
): Float32Array {
  const dur = 1.05;
  const total = Math.floor(dur * sr);
  const mix = new Float32Array(total);
  let seed = 13579 >>> 0;
  const rand = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < total; i++) mix[i] = (rand() * 2 - 1) * noiseLevel;
  const omit = new Set(omitStrings);
  let idx = 0;
  for (const s of chord.strings) {
    if (s.frequencyHz === null || omit.has(s.stringNumber)) continue;
    const start = Math.floor(idx * 0.016 * sr);
    const rem = Math.max(0.1, dur - idx * 0.016);
    const damping = s.frequencyHz > 260 ? 0.985 : s.frequencyHz < 160 ? 0.996 : 0.993;
    const pluck = synthPluckedString(s.frequencyHz, rem, sr, 200 + s.stringNumber * 19, damping, 0.22);
    for (let i = 0; i < pluck.length && start + i < total; i++) {
      mix[start + i] = mix[start + i]! + pluck[i]!;
    }
    idx++;
  }
  return mix;
}

function captureWindowFrames(wav: Float32Array, sr = 48000, fftSize = CHORD_THRESHOLDS.fftSize): Float32Array[] {
  const frames: Float32Array[] = [];
  for (let t = 0.08; t <= 0.68; t += 0.06) {
    if (Math.floor(t * sr) + fftSize > wav.length) break;
    frames.push(waveformToSpectrum(wav, sr, fftSize, t, 1));
  }
  return frames;
}

describe("chord catalog voicings and frequencies", () => {
  it("defines the 8 beginner guitar chords with exact shapes and notes", () => {
    const expected: Record<string, { shape: string; notes: string }> = {
      C: { shape: "x32010", notes: "x C E G C E" },
      G: { shape: "320003", notes: "G B D G B G" },
      D: { shape: "xx0232", notes: "x x D A D F#" },
      A: { shape: "x02220", notes: "x A E A C# E" },
      E: { shape: "022100", notes: "E B E G# B E" },
      Am: { shape: "x02210", notes: "x A E A C E" },
      Em: { shape: "022000", notes: "E B E G B E" },
      Dm: { shape: "xx0231", notes: "x x D A D F" },
    };
    expect(GUITAR_CHORDS.map((c) => c.id)).toEqual(Object.keys(expected));
    for (const chord of GUITAR_CHORDS) {
      expect(chord.shape).toBe(expected[chord.id]!.shape);
      const notes = chord.strings.map((s) => s.noteName ?? "x").join(" ");
      expect(notes, chord.id).toBe(expected[chord.id]!.notes);
    }
  });

  it("defines the 8 beginner ukulele chords (standard re-entrant GCEA) with exact shapes and notes", () => {
    const expected: Record<string, { shape: string; notes: string }> = {
      C: { shape: "0003", notes: "G C E C" },
      G: { shape: "0232", notes: "G D G B" },
      Am: { shape: "2000", notes: "A C E A" },
      F: { shape: "2010", notes: "A C F A" },
      D: { shape: "2220", notes: "A D F# A" },
      A: { shape: "2100", notes: "A C# E A" },
      Em: { shape: "0432", notes: "G E G B" },
      Dm: { shape: "2210", notes: "A D F A" },
    };
    expect(UKULELE_CHORDS.map((c) => c.id)).toEqual(Object.keys(expected));
    for (const chord of UKULELE_CHORDS) {
      expect(chord.shape).toBe(expected[chord.id]!.shape);
      const notes = chord.strings.map((s) => s.noteName ?? "x").join(" ");
      expect(notes, chord.id).toBe(expected[chord.id]!.notes);
    }
  });

  it("defines the 8 beginner baritone ukulele chords (D3 G3 B3 E4) with exact shapes and notes", () => {
    const expected: Record<string, { shape: string; notes: string }> = {
      G: { shape: "0003", notes: "D G B G" },
      C: { shape: "2010", notes: "E G C E" },
      D: { shape: "0232", notes: "D A D F#" },
      Em: { shape: "2000", notes: "E G B E" },
      Am: { shape: "2210", notes: "E A C E" },
      E: { shape: "2100", notes: "E G# B E" },
      A: { shape: "2220", notes: "E A C# E" },
      Dm: { shape: "0231", notes: "D A D F" },
    };
    expect(BARITONE_CHORDS.map((c) => c.id)).toEqual(Object.keys(expected));
    for (const chord of BARITONE_CHORDS) {
      expect(chord.shape).toBe(expected[chord.id]!.shape);
      const notes = chord.strings.map((s) => s.noteName ?? "x").join(" ");
      expect(notes, chord.id).toBe(expected[chord.id]!.notes);
    }
  });

  it("defines the 8 beginner guitalele chords by sounding name with guitar shape subtitles", () => {
    const expected: Record<string, { shape: string; subtitle: string; notes: string }> = {
      C: { shape: "320003", subtitle: "G shape", notes: "C E G C E C" },
      G: { shape: "xx0232", subtitle: "D shape", notes: "x x G D G B" },
      D: { shape: "x02220", subtitle: "A shape", notes: "x D A D F# A" },
      A: { shape: "022100", subtitle: "E shape", notes: "A E A C# E A" },
      F: { shape: "x32010", subtitle: "C shape", notes: "x F A C F A" },
      Am: { shape: "022000", subtitle: "Em shape", notes: "A E A C E A" },
      Dm: { shape: "x02210", subtitle: "Am shape", notes: "x D A D F A" },
      Gm: { shape: "xx0231", subtitle: "Dm shape", notes: "x x G D G B♭" },
    };
    expect(GUITALELE_CHORDS.map((c) => c.id)).toEqual(Object.keys(expected));
    for (const chord of GUITALELE_CHORDS) {
      expect(chord.shape, chord.id).toBe(expected[chord.id]!.shape);
      expect(chord.subtitle, chord.id).toBe(expected[chord.id]!.subtitle);
      const notes = chord.strings.map((s) => s.noteName ?? "x").join(" ");
      expect(notes, chord.id).toBe(expected[chord.id]!.notes);
    }
  });

  it("validates every curated voicing across all 4 instruments, 12 roots, and 7 types", () => {
    const instruments: ChordInstrument[] = ["guitar", "ukulele", "baritone", "guitalele"];
    for (const inst of instruments) {
      for (const root of CHORD_ROOTS) {
        for (const type of CHORD_TYPES) {
          const voicings = getVoicingsFor(inst, root.pc, type.id);
          expect(voicings.length, `${inst} ${root.name}${type.suffix}`).toBeGreaterThan(0);
        }
      }
      for (const v of ALL_CHORDS_BY_INSTRUMENT[inst]) {
        const expectedPcs = getTypeInfo(v.type)
          .intervals.map((iv) => (v.rootPc + iv) % 12)
          .sort((a, b) => a - b);
        const label = `${inst}:${v.id} (${v.shape})`;
        if (v.type === "9" && (inst === "ukulele" || inst === "baritone")) {
          // 4 strings, 5 chord tones: the 5th may be omitted (see catalog voicing rules).
          const fifth = (v.rootPc + 7) % 12;
          for (const pc of v.pitchClasses) expect(expectedPcs, label).toContain(pc);
          for (const pc of expectedPcs) if (pc !== fifth) expect(v.pitchClasses, label).toContain(pc);
        } else {
          expect(v.pitchClasses, label).toEqual(expectedPcs);
        }
        const fretted = v.strings
          .map((s) => s.fret)
          .filter((f): f is number => f !== null && f > 0);
        if (fretted.length > 0) {
          const span = Math.max(...fretted) - Math.min(...fretted);
          // Span up to 5 is allowed only high up the neck (fret 7+), where frets are closer.
          expect(span, v.id).toBeLessThanOrEqual(Math.min(...fretted) >= 7 ? 5 : 4);
        }
      }
    }
  });

  it("computes exact equal-temperament frequencies at A4 = 440 Hz", () => {
    const guitarA = getChord("guitar", "A")!;
    expect(guitarA.strings[1]!.frequencyHz).toBeCloseTo(110, 2);
    expect(guitarA.strings[3]!.frequencyHz).toBeCloseTo(220, 2);
    const ukeAm = getChord("ukulele", "Am")!;
    expect(ukeAm.strings[0]!.frequencyHz).toBeCloseTo(440, 2);
    expect(ukeAm.strings[3]!.frequencyHz).toBeCloseTo(440, 2);
    const guitaleleA = getChord("guitalele", "A")!;
    // String 6 open = A2 = 110 Hz, String 1 open = A4 = 440 Hz
    expect(guitaleleA.strings[0]!.frequencyHz).toBeCloseTo(110, 2);
    expect(guitaleleA.strings[5]!.frequencyHz).toBeCloseTo(440, 2);
  });
});

describe("chord spectrum analysis and strum reliability", () => {
  const SR = 48000;
  const FFT = CHORD_THRESHOLDS.fftSize;

  it("identifies all 32 beginner chords across all 4 instruments as clean", () => {
    const allBeginner = [
      ...GUITAR_CHORDS,
      ...UKULELE_CHORDS,
      ...BARITONE_CHORDS,
      ...GUITALELE_CHORDS,
    ];
    for (const chord of allBeginner) {
      const wav = synthChordWaveform(chord, { sampleRate: SR });
      const mags = waveformToSpectrum(wav, SR, FFT);
      const res = analyzeChordSpectrum(mags, SR, FFT, chord);
      expect(res.verdict, chord.instrument + ":" + chord.id).toBe("clean");
      expect(res.ringingCount, chord.id).toBe(res.expectedCount);
      expect(res.outOfTune, chord.id).toBe(false);
      expect(res.wrongChord, chord.id).toBeNull();
    }
  });

  it("detects fast-decaying high strings reliably using 80-700 ms peak-hold frames", () => {
    const allBeginner = [
      ...GUITAR_CHORDS,
      ...UKULELE_CHORDS,
      ...BARITONE_CHORDS,
      ...GUITALELE_CHORDS,
    ];
    for (const chord of allBeginner) {
      const wav = synthFastDecayChord(chord, SR, 0.012);
      const frames = captureWindowFrames(wav, SR, FFT);
      const res = analyzeChordFrames(frames, SR, FFT, chord);
      expect(res.verdict, "fast-decay " + chord.instrument + ":" + chord.id).toBe("clean");
    }
  });

  it("handles phone-mic low-frequency rolloff (2-pole 240 Hz HPF) on guitar chords", () => {
    for (const chord of GUITAR_CHORDS) {
      const wav = phoneMicFilter(synthChordWaveform(chord, { sampleRate: SR, noiseLevel: 0.01 }), 240, SR);
      const frames = captureWindowFrames(wav, SR, FFT);
      const res = analyzeChordFrames(frames, SR, FFT, chord);
      expect(res.verdict, "phone-mic guitar:" + chord.id).toBe("clean");
    }
  });

  it("detects barre chords up the neck cleanly across all 4 instruments", () => {
    const barreIds: [ChordInstrument, string][] = [
      ["guitar", "F:major:e-barre"],
      ["guitar", "Bb:major:e-barre"],
      ["guitar", "Bb:major:a-barre"],
      ["guitar", "Cs:m:a-barre"],
      ["ukulele", "Bb:major:a-barre"],
      ["baritone", "F:major:e-barre"],
      ["guitalele", "Bb:major:e-barre"],
    ];
    for (const [inst, id] of barreIds) {
      const chord = getChord(inst, id)!;
      expect(chord, inst + ":" + id).toBeDefined();
      const wav = synthChordWaveform(chord, { sampleRate: SR });
      const frames = captureWindowFrames(wav, SR, FFT);
      const res = analyzeChordFrames(frames, SR, FFT, chord);
      expect(res.verdict, inst + ":" + id).toBe("clean");
    }
  });

  it("confirms missing strings across two consecutive strums and protects previously heard strings", () => {
    const c = getChord("guitar", "C")!;
    const cleanFrames = captureWindowFrames(synthChordWaveform(c, { sampleRate: SR }), SR, FFT);
    const muted2Frames = captureWindowFrames(
      synthChordWaveform(c, { sampleRate: SR, omitStrings: [2] }),
      SR,
      FFT,
    );

    const history = createStrumHistory();

    // 1st strum with 2nd string muted: neutral "unsure", NOT orange "missing"
    const r1 = analyzeChordFrames(muted2Frames, SR, FFT, c, undefined, history);
    expect(r1.verdict).toBe("unsure");
    expect(r1.strings.find((s) => s.spec.stringNumber === 2)!.status).toBe("unsure");
    expect(r1.tip).toContain("Didn't quite catch the 2nd string");

    // 2nd consecutive strum with 2nd string still muted: confirmed "missing" (orange)
    const r2 = analyzeChordFrames(muted2Frames, SR, FFT, c, undefined, history);
    expect(r2.verdict).toBe("almost");
    expect(r2.strings.find((s) => s.spec.stringNumber === 2)!.status).toBe("missing");

    // Clean strum resets the history
    const r3 = analyzeChordFrames(cleanFrames, SR, FFT, c, undefined, history);
    expect(r3.verdict).toBe("clean");

    // Next strum has a weak/muted 2nd string: because it was heard on r3, it stays "unsure"
    const r4 = analyzeChordFrames(muted2Frames, SR, FFT, c, undefined, history);
    expect(r4.verdict).toBe("unsure");
    expect(r4.strings.find((s) => s.spec.stringNumber === 2)!.status).toBe("unsure");
  });

  it("flags a missing string on single-strum stateless analysis (guitar C, G; ukulele C)", () => {
    const c = getChord("guitar", "C")!;
    const resC = analyzeChordSpectrum(
      waveformToSpectrum(synthChordWaveform(c, { sampleRate: SR, omitStrings: [2] }), SR, FFT),
      SR,
      FFT,
      c,
    );
    expect(resC.verdict).toBe("almost");
    expect(resC.strings.find((s) => s.spec.stringNumber === 2)!.status).toBe("missing");
    expect(resC.tip).toContain("2nd string");

    const g = getChord("guitar", "G")!;
    const resG = analyzeChordSpectrum(
      waveformToSpectrum(synthChordWaveform(g, { sampleRate: SR, omitStrings: [3] }), SR, FFT),
      SR,
      FFT,
      g,
    );
    expect(resG.verdict).toBe("almost");
    expect(resG.strings.find((s) => s.spec.stringNumber === 3)!.status).toBe("missing");

    const uC = getChord("ukulele", "C")!;
    const resUC = analyzeChordSpectrum(
      waveformToSpectrum(synthChordWaveform(uC, { sampleRate: SR, omitStrings: [1] }), SR, FFT),
      SR,
      FFT,
      uC,
    );
    expect(resUC.verdict).toBe("almost");
    expect(resUC.strings.find((s) => s.spec.stringNumber === 1)!.status).toBe("missing");
  });

  it("detects clearly wrong chords but stays cautious on near-identical chords", () => {
    const targetC = getChord("guitar", "C")!;
    const playedG = getChord("guitar", "G")!;
    const res = analyzeChordSpectrum(
      waveformToSpectrum(synthChordWaveform(playedG, { sampleRate: SR }), SR, FFT),
      SR,
      FFT,
      targetC,
    );
    expect(res.verdict).toBe("wrong-chord");
    expect(res.wrongChord?.chord.id).toBe("G");

    // Near-identical chords (C vs Cmaj7, D vs Dsus4) must NOT trigger wrong-chord hints
    const cMaj7 = getChord("guitar", "C:maj7:open")!;
    expect(areNearIdenticalChords(targetC, cMaj7)).toBe(true);
    const resNear = analyzeChordSpectrum(
      waveformToSpectrum(synthChordWaveform(cMaj7, { sampleRate: SR }), SR, FFT),
      SR,
      FFT,
      targetC,
      [targetC, cMaj7],
    );
    expect(resNear.wrongChord).toBeNull();
  });

  it("detects out-of-tune strings when detuned by +38 cents", () => {
    const d = getChord("guitar", "D")!;
    const wav = synthChordWaveform(d, { sampleRate: SR, detuneCents: 38 });
    const mags = waveformToSpectrum(wav, SR, FFT);
    const res = analyzeChordSpectrum(mags, SR, FFT, d);
    expect(res.outOfTune).toBe(true);
    expect(res.medianAbsCents).not.toBeNull();
    expect(res.medianAbsCents!).toBeGreaterThan(25);
  });

  it("returns unclear on silence / room noise only", () => {
    const c = getChord("guitar", "C")!;
    const mags = new Float32Array(FFT / 2).fill(1e-6);
    const res = analyzeChordSpectrum(mags, SR, FFT, c);
    expect(res.verdict).toBe("unclear");
    expect(res.ringingCount).toBe(0);
  });
});

describe("chord storage and SVG diagram", () => {
  it("persists and validates both beginner and extended chord IDs per instrument", () => {
    const map = new Map<string, string>();
    const mem = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };
    expect(loadSavedChordId("guitar", mem)).toBeNull();
    saveChordId("guitar", "Bb:major:e-barre", mem);
    saveChordId("guitalele", "C", mem);
    saveChordId("baritone", "Em", mem);
    expect(loadSavedChordId("guitar", mem)).toBe("Bb:major:e-barre");
    expect(loadSavedChordId("guitalele", mem)).toBe("C");
    expect(loadSavedChordId("baritone", mem)).toBe("Em");
    map.set(chordStorageKey("guitar"), "NotAChord");
    expect(loadSavedChordId("guitar", mem)).toBeNull();
  });

  it("handles disabled localStorage gracefully", () => {
    const broken = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(loadSavedChordId("guitar", broken)).toBeNull();
    expect(() => saveChordId("guitar", "C", broken)).not.toThrow();
  });

  it("renders open, unsure, barre, and up-the-neck fret-label chord diagrams", () => {
    const c = getChord("guitar", "C")!;
    const svg = renderChordDiagramSvg(c, ["muted", "ringing", "ringing", "ringing", "unsure", "missing"]);
    expect(svg).toContain("chord-marker-x");
    expect(svg).toContain("chord-marker-o");
    expect(svg).toContain("state-ringing");
    expect(svg).toContain("state-unsure");
    expect(svg).toContain("state-missing");
    expect(svg).toContain(">C<");

    const bbBarre = getChord("guitar", "Bb:major:e-barre")!;
    expect(bbBarre.baseFret).toBe(6);
    const barreSvg = renderChordDiagramSvg(bbBarre);
    expect(barreSvg).toContain("chord-barre");
    expect(barreSvg).toContain(">6fr<");
    expect(barreSvg).not.toContain("chord-nut");
  });
});

describe("chord pages, navigation, SEO, sitemap, and SW cache", () => {
  it("links to Chord Checker from homepage and all four instrument tuner pages", () => {
    expect(homeHtml).toContain('<a class="instrument-card" href="./guitar/chords/">');
    expect(homeHtml).toContain("Chord Checker");
    expect(guitarHtml).toContain('href="./chords/"');
    expect(ukuleleHtml).toContain('href="./chords/"');
    expect(baritoneHtml).toContain('href="./chords/"');
    expect(guitaleleHtml).toContain('href="./chords/"');
  });

  it("includes FAQPage JSON-LD, canonical URLs, 4-instrument switch, More chords, and footer links on all 4 chord pages", () => {
    for (const [name, html, canonical] of [
      ["guitar", guitarChordsHtml, "https://adfreetuner.com/guitar/chords/"],
      ["ukulele", ukuleleChordsHtml, "https://adfreetuner.com/ukulele/chords/"],
      ["baritone", baritoneChordsHtml, "https://adfreetuner.com/baritoneukulele/chords/"],
      ["guitalele", guitaleleChordsHtml, "https://adfreetuner.com/guitalele/chords/"],
    ] as const) {
      expect(html, name).toContain('rel="canonical" href="' + canonical + '"');
      expect(html, name).toContain('class="home-links"');
      expect(html, name).toContain('class="hs-style chord-inst-switch"');
      expect(html, name).toContain('id="more-chords-btn"');
      expect(html, name).toContain('id="chord-root"');
      expect(html, name).toContain('id="chord-type"');
      expect(html, name).toContain('"@type": "FAQPage"');
      expect(sitemap).toContain("<loc>" + canonical + "</loc>");
    }
    expect(swJs).toContain("guitar-tuner-v5:");
  });
});
