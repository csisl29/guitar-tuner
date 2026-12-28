import { describe, expect, it } from "vitest";
import { readMicProcessing, micConstraints } from "../src/audio/engine";
import {
  STEADY_LOCK_READINGS,
  WINDOWS_TIP_DELAY_MS,
  WindowsTipTracker,
  isWindowsDesktop,
} from "../src/ui/windows-tip";
import { NoiseGate } from "../src/pitch/smooth";
import {
  ANALYSIS_BUFFER_SIZE,
  NORMALIZE_MIN_RMS,
  computeRms,
  createPitchDetector,
  detectPitch,
  normalizeForDetection,
} from "../src/pitch/detect";
import { midiToFrequency, STANDARD_STRINGS, DEFAULT_A4, IN_TUNE_CENTS, IN_TUNE_EXIT_CENTS } from "../src/pitch/notes";
import { guitarWave } from "./helpers";
import mainSource from "../src/main.ts?raw";
import chromaticSource from "../src/chromatic.ts?raw";

const WINDOWS_CHROME =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const WINDOWS_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const MAC_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

describe("microphone settings check", () => {
  it("still asks the browser for raw, unprocessed audio", () => {
    expect(micConstraints()).toMatchObject({
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      voiceIsolation: false,
    });
  });

  it("reports when the browser left processing switched on", () => {
    const state = readMicProcessing({
      echoCancellation: false,
      noiseSuppression: true,
      autoGainControl: false,
    });
    expect(state.noiseSuppression).toBe(true);
    expect(state.processingEnabled).toBe(true);
  });

  it("reports raw capture when every stage is off", () => {
    const state = readMicProcessing({
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    });
    expect(state).toEqual({
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      voiceIsolation: null,
      processingEnabled: false,
    });
  });

  it("treats unreported settings as unknown, not enabled", () => {
    expect(readMicProcessing(undefined).processingEnabled).toBe(false);
    expect(readMicProcessing({}).echoCancellation).toBeNull();
  });

  it("notices voice isolation when the browser reports it", () => {
    const settings = { voiceIsolation: true } as MediaTrackSettings;
    expect(readMicProcessing(settings).processingEnabled).toBe(true);
  });
});

describe("Windows desktop detection", () => {
  it("recognises Windows desktop Chrome and Edge", () => {
    expect(isWindowsDesktop({ userAgent: WINDOWS_CHROME })).toBe(true);
    expect(isWindowsDesktop({ userAgent: WINDOWS_EDGE })).toBe(true);
    expect(isWindowsDesktop({ userAgent: "", userAgentData: { platform: "Windows", mobile: false } })).toBe(true);
  });

  it("ignores phones, tablets on other platforms, and Mac", () => {
    expect(isWindowsDesktop({ userAgent: ANDROID_CHROME })).toBe(false);
    expect(isWindowsDesktop({ userAgent: IPHONE })).toBe(false);
    expect(isWindowsDesktop({ userAgent: MAC_CHROME })).toBe(false);
    expect(isWindowsDesktop({ userAgent: "Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1)" })).toBe(false);
    expect(isWindowsDesktop({ userAgent: WINDOWS_CHROME, userAgentData: { platform: "Windows", mobile: true } })).toBe(false);
  });
});

describe("Windows tip trigger logic", () => {
  it("never shows on non-Windows devices", () => {
    const tracker = new WindowsTipTracker(false);
    tracker.start(0, true);
    expect(tracker.observe({ listening: true, locked: false, now: 20000 })).toBeNull();
  });

  it("shows straight away when the browser reports processing still on", () => {
    const tracker = new WindowsTipTracker(true);
    tracker.start(1000, true);
    expect(tracker.observe({ listening: true, locked: false, now: 1010 })).toBe("processing");
  });

  it("waits about 4.5 seconds of listening with no locked note", () => {
    const tracker = new WindowsTipTracker(true);
    tracker.start(0, false);
    expect(WINDOWS_TIP_DELAY_MS).toBeGreaterThanOrEqual(4000);
    expect(WINDOWS_TIP_DELAY_MS).toBeLessThanOrEqual(5000);
    expect(tracker.observe({ listening: true, locked: false, now: WINDOWS_TIP_DELAY_MS - 1 })).toBeNull();
    expect(tracker.observe({ listening: true, locked: false, now: WINDOWS_TIP_DELAY_MS })).toBe("no-note");
  });

  it("hides once notes lock steadily", () => {
    const tracker = new WindowsTipTracker(true);
    tracker.start(0, false);
    expect(tracker.observe({ listening: true, locked: false, now: 6000 })).toBe("no-note");
    let reason: string | null = "no-note";
    for (let i = 0; i < STEADY_LOCK_READINGS; i++) {
      reason = tracker.observe({ listening: true, locked: true, now: 6100 + i * 16 });
    }
    expect(reason).toBeNull();
    expect(tracker.observe({ listening: true, locked: false, now: 20000 })).toBeNull();
  });

  it("does not treat a brief flicker as a steady lock", () => {
    const tracker = new WindowsTipTracker(true);
    tracker.start(0, false);
    tracker.observe({ listening: true, locked: true, now: 1000 });
    tracker.observe({ listening: true, locked: true, now: 1016 });
    expect(tracker.observe({ listening: true, locked: false, now: 5000 })).toBe("no-note");
  });

  it("stays hidden after dismissal and while not listening", () => {
    const tracker = new WindowsTipTracker(true);
    tracker.start(0, true);
    tracker.dismiss();
    expect(tracker.observe({ listening: true, locked: false, now: 10 })).toBeNull();
    tracker.stop();
    tracker.start(100, true);
    expect(tracker.observe({ listening: true, locked: false, now: 200 })).toBeNull();

    const stopped = new WindowsTipTracker(true);
    stopped.start(0, true);
    stopped.stop();
    expect(stopped.observe({ listening: false, locked: false, now: 9000 })).toBeNull();
  });

  it("is wired into the instrument pages and the chromatic tuner", () => {
    for (const source of [mainSource, chromaticSource]) {
      expect(source).toContain("createWindowsTip");
      expect(source).toContain("micProcessingState.processingEnabled");
      expect(source).toContain("windowsTip.reading(");
      expect(source).toContain("windowsTip.stopped()");
    }
  });
});

describe("quiet desktop pluck lock-in", () => {
  it("opens the gate for a quiet but very clear pluck", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.0022, 0.95)).toBe(true);
  });

  it("still keeps quiet hiss closed", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.002, 0.9)).toBe(false);
    expect(gate.isOpen(0.0015, 0.97)).toBe(false);
    expect(gate.isOpen(0.0022, 0.8)).toBe(false);
  });

  it("does not open the quiet path once ambient noise has raised the floor", () => {
    const gate = new NoiseGate();
    for (let i = 0; i < 200; i++) {
      gate.isOpen(0.0022, 0.3);
    }
    expect(gate.isOpen(0.0022, 0.95)).toBe(false);
  });

  it("boosts a very quiet gated frame for detection without boosting silence", () => {
    expect(NORMALIZE_MIN_RMS).toBeLessThanOrEqual(0.0008);
    const quiet = guitarWave(midiToFrequency(45, 440), 48000, ANALYSIS_BUFFER_SIZE, { amplitude: 0.0014 });
    const rms = computeRms(quiet);
    expect(rms).toBeGreaterThan(NORMALIZE_MIN_RMS);
    expect(rms).toBeLessThan(0.0012);
    const boosted = normalizeForDetection(quiet);
    expect(computeRms(boosted)).toBeGreaterThan(rms * 2);
    const pitch = detectPitch(createPitchDetector(), boosted, 48000);
    expect(pitch).not.toBeNull();
    expect(Math.abs(pitch!.frequency - midiToFrequency(45, 440))).toBeLessThan(2);

    const silence = new Float32Array(ANALYSIS_BUFFER_SIZE);
    expect(computeRms(normalizeForDetection(silence))).toBe(0);
  });

  it("leaves standard guitar tuning defaults unchanged", () => {
    expect(STANDARD_STRINGS.map((string) => string.label)).toEqual(["E2", "A2", "D3", "G3", "B3", "E4"]);
    expect(DEFAULT_A4).toBe(440);
    expect(IN_TUNE_CENTS).toBe(8);
    expect(IN_TUNE_EXIT_CENTS).toBe(10);
  });
});
