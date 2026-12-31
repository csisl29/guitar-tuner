import { describe, expect, it } from "vitest";
import { GUITAR_CHORDS, UKULELE_CHORDS, getChord } from "../src/chords/catalog";
import { CHORD_THRESHOLDS, analyzeChordSpectrum } from "../src/chords/analyze";
import { renderChordDiagramSvg } from "../src/chords/diagram";
import { chordStorageKey, loadSavedChordId, saveChordId } from "../src/chords/storage";
import { synthChordWaveform, waveformToSpectrum } from "./chord-synth";
import guitarChordsHtml from "../guitar/chords/index.html?raw";
import ukuleleChordsHtml from "../ukulele/chords/index.html?raw";
import homeHtml from "../index.html?raw";
import guitarHtml from "../guitar/index.html?raw";
import ukuleleHtml from "../ukulele/index.html?raw";
import sitemap from "../public/sitemap.xml?raw";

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

  it("computes exact equal-temperament frequencies at A4 = 440 Hz", () => {
    const guitarA = getChord("guitar", "A")!;
    // String 5 open = A2 = 110 Hz, String 3 fret 2 = A3 = 220 Hz
    expect(guitarA.strings[1]!.frequencyHz).toBeCloseTo(110, 2);
    expect(guitarA.strings[3]!.frequencyHz).toBeCloseTo(220, 2);
    const ukeAm = getChord("ukulele", "Am")!;
    // String 4 fret 2 = A4 = 440 Hz, String 1 open = A4 = 440 Hz
    expect(ukeAm.strings[0]!.frequencyHz).toBeCloseTo(440, 2);
    expect(ukeAm.strings[3]!.frequencyHz).toBeCloseTo(440, 2);
  });
});

describe("chord spectrum analysis on Karplus-Strong synthetic audio", () => {
  const SR = 48000;
  const FFT = CHORD_THRESHOLDS.fftSize;

  it("identifies all 8 full guitar chords as clean", () => {
    for (const chord of GUITAR_CHORDS) {
      const wav = synthChordWaveform(chord, { sampleRate: SR });
      const mags = waveformToSpectrum(wav, SR, FFT);
      const res = analyzeChordSpectrum(mags, SR, FFT, chord);
      expect(res.verdict, "guitar " + chord.id).toBe("clean");
      expect(res.ringingCount, chord.id).toBe(res.expectedCount);
      expect(res.outOfTune, chord.id).toBe(false);
      expect(res.wrongChord, chord.id).toBeNull();
    }
  });

  it("identifies all 8 full ukulele chords as clean", () => {
    for (const chord of UKULELE_CHORDS) {
      const wav = synthChordWaveform(chord, { sampleRate: SR });
      const mags = waveformToSpectrum(wav, SR, FFT);
      const res = analyzeChordSpectrum(mags, SR, FFT, chord);
      expect(res.verdict, "ukulele " + chord.id).toBe("clean");
      expect(res.ringingCount, chord.id).toBe(res.expectedCount);
      expect(res.outOfTune, chord.id).toBe(false);
    }
  });

  it("flags a missing string on guitar C (2nd string C4 muted, even with C3 ringing)", () => {
    const c = getChord("guitar", "C")!;
    const wav = synthChordWaveform(c, { sampleRate: SR, omitStrings: [2] });
    const mags = waveformToSpectrum(wav, SR, FFT);
    const res = analyzeChordSpectrum(mags, SR, FFT, c);
    expect(res.verdict).toBe("almost");
    expect(res.ringingCount).toBe(4);
    const s2 = res.strings.find((s) => s.spec.stringNumber === 2)!;
    expect(s2.status).toBe("missing");
    expect(res.tip).toContain("2nd string");
  });

  it("flags a missing open string on guitar G (3rd string G3 muted)", () => {
    const g = getChord("guitar", "G")!;
    const wav = synthChordWaveform(g, { sampleRate: SR, omitStrings: [3] });
    const mags = waveformToSpectrum(wav, SR, FFT);
    const res = analyzeChordSpectrum(mags, SR, FFT, g);
    expect(res.verdict).toBe("almost");
    const s3 = res.strings.find((s) => s.spec.stringNumber === 3)!;
    expect(s3.status).toBe("missing");
  });

  it("flags a missing string on ukulele C (1st string C5 muted)", () => {
    const c = getChord("ukulele", "C")!;
    const wav = synthChordWaveform(c, { sampleRate: SR, omitStrings: [1] });
    const mags = waveformToSpectrum(wav, SR, FFT);
    const res = analyzeChordSpectrum(mags, SR, FFT, c);
    expect(res.verdict).toBe("almost");
    const s1 = res.strings.find((s) => s.spec.stringNumber === 1)!;
    expect(s1.status).toBe("missing");
  });

  it("detects wrong chords via 12-bin chroma matching", () => {
    const targetC = getChord("guitar", "C")!;
    const playedG = getChord("guitar", "G")!;
    const wav = synthChordWaveform(playedG, { sampleRate: SR });
    const mags = waveformToSpectrum(wav, SR, FFT);
    const res = analyzeChordSpectrum(mags, SR, FFT, targetC);
    expect(res.verdict).toBe("wrong-chord");
    expect(res.wrongChord?.chord.id).toBe("G");

    const ukeTargetC = getChord("ukulele", "C")!;
    const ukePlayedD = getChord("ukulele", "D")!;
    const ukeWav = synthChordWaveform(ukePlayedD, { sampleRate: SR });
    const ukeMags = waveformToSpectrum(ukeWav, SR, FFT);
    const ukeRes = analyzeChordSpectrum(ukeMags, SR, FFT, ukeTargetC);
    expect(ukeRes.verdict).toBe("wrong-chord");
    expect(ukeRes.wrongChord?.chord.id).toBe("D");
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
  it("persists and validates last chosen chord per instrument", () => {
    const map = new Map<string, string>();
    const mem = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { map.set(k, v); },
    };
    expect(loadSavedChordId("guitar", mem)).toBeNull();
    saveChordId("guitar", "Em", mem);
    saveChordId("ukulele", "F", mem);
    expect(loadSavedChordId("guitar", mem)).toBe("Em");
    expect(loadSavedChordId("ukulele", mem)).toBe("F");
    map.set(chordStorageKey("guitar"), "NotAChord");
    expect(loadSavedChordId("guitar", mem)).toBeNull();
  });

  it("handles disabled localStorage gracefully", () => {
    const broken = {
      getItem: () => { throw new Error("SecurityError"); },
      setItem: () => { throw new Error("QuotaExceededError"); },
    };
    expect(loadSavedChordId("guitar", broken)).toBeNull();
    expect(() => saveChordId("guitar", "C", broken)).not.toThrow();
  });

  it("renders chord diagram SVG with X, O, dots, finger numbers, and states", () => {
    const c = getChord("guitar", "C")!;
    const svg = renderChordDiagramSvg(c, ["muted", "ringing", "ringing", "ringing", "missing", "ringing"]);
    expect(svg).toContain("chord-marker-x");
    expect(svg).toContain("chord-marker-o");
    expect(svg).toContain("state-ringing");
    expect(svg).toContain("state-missing");
    expect(svg).toContain(">C<");
  });
});

describe("chord pages, navigation, SEO and sitemap", () => {
  it("links to Chord Checker from homepage, guitar tuner, and ukulele tuner", () => {
    expect(homeHtml).toContain('<a class="instrument-card" href="./guitar/chords/">');
    expect(homeHtml).toContain("Chord Checker");
    expect(guitarHtml).toContain('href="./chords/"');
    expect(ukuleleHtml).toContain('href="./chords/"');
  });

  it("includes matching FAQPage JSON-LD, canonical URLs, switch, and bottom links on both chord pages", () => {
    for (const [name, html, canonical] of [
      ["guitar", guitarChordsHtml, "https://adfreetuner.com/guitar/chords/"],
      ["ukulele", ukuleleChordsHtml, "https://adfreetuner.com/ukulele/chords/"],
    ] as const) {
      expect(html, name).toContain('rel="canonical" href="' + canonical + '"');
      expect(html, name).toContain('class="home-links"');
      expect(html, name).toContain('class="hs-style"');
      expect(html, name).toContain('"@type": "FAQPage"');
      expect(sitemap).toContain("<loc>" + canonical + "</loc>");
      expect(sitemap).toContain("<lastmod>2026-12-31</lastmod>");
    }
  });
});
