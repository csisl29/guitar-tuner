import { describe, expect, it } from "vitest";
import {
  binToFrequency,
  formatCentsLabel,
  frequencyToX,
  interpolatePeakBin,
  normaliseDb,
  noteLabel,
  peakTone,
  percentile,
  pickPeakNear,
  spectrumRange,
  spectrumTicks,
  targetLines,
  xToFrequency,
} from "../src/ui/spectrum";

describe("spectrum axis mapping", () => {
  const guitar = spectrumRange("acoustic-guitar");

  it("uses ranges suited to each instrument", () => {
    expect(guitar).toEqual({ minHz: 60, maxHz: 1500 });
    expect(spectrumRange("ukulele").minHz).toBeGreaterThan(guitar.minHz);
    expect(spectrumRange("chromatic").minHz).toBeLessThan(guitar.minHz);
    expect(spectrumRange("chromatic").maxHz).toBeGreaterThan(guitar.maxHz);
    expect(spectrumRange(undefined)).toEqual(guitar);
  });

  it("maps the range ends to 0 and 1 and is logarithmic", () => {
    expect(frequencyToX(60, guitar)).toBeCloseTo(0, 6);
    expect(frequencyToX(1500, guitar)).toBeCloseTo(1, 6);
    // Equal musical intervals get equal spacing: one octave anywhere.
    const octaveLow = frequencyToX(220, guitar) - frequencyToX(110, guitar);
    const octaveHigh = frequencyToX(880, guitar) - frequencyToX(440, guitar);
    expect(octaveLow).toBeCloseTo(octaveHigh, 6);
    expect(frequencyToX(Math.sqrt(60 * 1500), guitar)).toBeCloseTo(0.5, 6);
  });

  it("clamps frequencies outside the range and round-trips inside it", () => {
    expect(frequencyToX(20, guitar)).toBe(0);
    expect(frequencyToX(9000, guitar)).toBe(1);
    expect(frequencyToX(0, guitar)).toBe(0);
    for (const hz of [82.41, 110, 329.63, 440]) {
      expect(xToFrequency(frequencyToX(hz, guitar), guitar)).toBeCloseTo(hz, 6);
    }
  });

  it("labels a few notes inside the range", () => {
    expect(noteLabel(40)).toBe("E2");
    expect(noteLabel(69)).toBe("A4");
    expect(noteLabel(60)).toBe("C4");
    for (const id of ["acoustic-guitar", "ukulele", "baritone-ukulele", "guitalele", "chromatic"]) {
      const range = spectrumRange(id);
      const ticks = spectrumTicks(id, range);
      expect(ticks.length).toBeGreaterThanOrEqual(4);
      for (const tick of ticks) {
        expect(tick.hz).toBeGreaterThanOrEqual(range.minHz);
        expect(tick.hz).toBeLessThanOrEqual(range.maxHz);
      }
    }
  });
});

describe("bin to frequency", () => {
  it("converts FFT bin indexes to hertz", () => {
    expect(binToFrequency(0, 48000, 16384)).toBe(0);
    expect(binToFrequency(1, 48000, 16384)).toBeCloseTo(2.9297, 3);
    expect(binToFrequency(100, 48000, 8192)).toBeCloseTo(585.9375, 3);
    expect(binToFrequency(38, 44100, 16384)).toBeCloseTo(102.28, 1);
  });
});

describe("target and harmonic lines", () => {
  const guitar = spectrumRange("acoustic-guitar");

  it("places the target at the string frequency and harmonics at 2x and 3x", () => {
    const lines = targetLines(110, guitar);
    expect(lines.map((l) => l.hz)).toEqual([110, 220, 330]);
    expect(lines.map((l) => l.harmonic)).toEqual([1, 2, 3]);
    expect(lines[0]!.x).toBeCloseTo(frequencyToX(110, guitar), 9);
    expect(lines[1]!.x).toBeCloseTo(frequencyToX(220, guitar), 9);
    expect(lines[2]!.x).toBeCloseTo(frequencyToX(330, guitar), 9);
  });

  it("hides harmonic lines that fall outside the visible range", () => {
    const lines = targetLines(600, guitar);
    expect(lines[0]!.x).not.toBeNull();
    expect(lines[1]!.x).not.toBeNull();
    expect(lines[2]!.x).toBeNull();
  });

  it("draws nothing when there is no target", () => {
    expect(targetLines(null, guitar)).toEqual([]);
  });
});

describe("peak picking", () => {
  const sampleRate = 48000;
  const fftSize = 16384;
  const binHz = sampleRate / fftSize;

  function spectrumWithPeaks(peaks: { hz: number; db: number }[]): Float32Array {
    const db = new Float32Array(fftSize / 2).fill(-110);
    for (const peak of peaks) {
      const centre = peak.hz / binHz;
      for (let i = 0; i < db.length; i++) {
        const d = i - centre;
        db[i] = Math.max(db[i]!, peak.db - 3 * d * d);
      }
    }
    return db;
  }

  it("finds the peak nearest the detected pitch, not the loudest peak overall", () => {
    const db = spectrumWithPeaks([
      { hz: 110, db: -40 },
      { hz: 220, db: -25 },
    ]);
    const bin = pickPeakNear(db, sampleRate, fftSize, 110);
    expect(bin).not.toBeNull();
    expect(binToFrequency(bin!, sampleRate, fftSize)).toBeGreaterThan(105);
    expect(binToFrequency(bin!, sampleRate, fftSize)).toBeLessThan(115);
  });

  it("refines the peak position between bins", () => {
    const trueHz = 110.8;
    const db = spectrumWithPeaks([{ hz: trueHz, db: -30 }]);
    const bin = pickPeakNear(db, sampleRate, fftSize, 110)!;
    const refined = binToFrequency(interpolatePeakBin(db, bin), sampleRate, fftSize);
    expect(Math.abs(refined - trueHz)).toBeLessThan(0.3);
  });

  it("returns nothing when the peak is below the noise floor or out of range", () => {
    const db = spectrumWithPeaks([{ hz: 110, db: -90 }]);
    expect(pickPeakNear(db, sampleRate, fftSize, 110, 120, -60)).toBeNull();
    expect(pickPeakNear(db, sampleRate, fftSize, 0)).toBeNull();
    const quiet = spectrumWithPeaks([{ hz: 440, db: -30 }]);
    // Nothing near 110 Hz stands out as a peak of its own, but the loudest bin is still returned;
    // the floor check is what hides it.
    expect(pickPeakNear(quiet, sampleRate, fftSize, 110, 120, -60)).toBeNull();
  });
});

describe("levels and colours", () => {
  it("normalises dB values between the floor and ceiling", () => {
    expect(normaliseDb(-100, -100, -40)).toBe(0);
    expect(normaliseDb(-40, -100, -40)).toBe(1);
    expect(normaliseDb(-70, -100, -40)).toBeCloseTo(0.5, 6);
    expect(normaliseDb(-10, -100, -40)).toBe(1);
    expect(normaliseDb(-Infinity, -100, -40)).toBe(0);
  });

  it("finds a percentile", () => {
    expect(percentile([5, 1, 3, 2, 4], 0)).toBe(1);
    expect(percentile([5, 1, 3, 2, 4], 1)).toBe(5);
    expect(percentile([5, 1, 3, 2, 4], 0.5)).toBe(3);
  });

  it("colours the peak like the dial and formats cents", () => {
    expect(peakTone(null, false)).toBe("idle");
    expect(peakTone(-20, false)).toBe("flat");
    expect(peakTone(20, false)).toBe("sharp");
    expect(peakTone(1, true)).toBe("in-tune");
    expect(formatCentsLabel(-18.4)).toBe("−18 cents");
    expect(formatCentsLabel(6.2)).toBe("+6 cents");
    expect(formatCentsLabel(0.3)).toBe("0 cents");
  });
});
