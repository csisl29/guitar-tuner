import { describe, expect, it } from "vitest";
import {
  WINDOWS_TIP_DELAY_MS,
  WindowsTipTracker,
  isMacDesktop,
  tipPlatformFor,
} from "../src/ui/windows-tip";
import windowsTipSource from "../src/ui/windows-tip.ts?raw";
import chordsPageSource from "../src/chords-page.ts?raw";
import mainSource from "../src/main.ts?raw";
import chromaticSource from "../src/chromatic.ts?raw";

const MAC_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const IPAD_DESKTOP =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const WINDOWS_EDGE =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

describe("Mac desktop detection", () => {
  it("recognises Mac desktop browsers", () => {
    expect(isMacDesktop({ userAgent: MAC_CHROME, platform: "MacIntel", maxTouchPoints: 0 })).toBe(true);
    expect(isMacDesktop({ userAgent: MAC_SAFARI, platform: "MacIntel", maxTouchPoints: 0 })).toBe(true);
    expect(isMacDesktop({ userAgent: "", userAgentData: { platform: "macOS", mobile: false } })).toBe(true);
  });

  it("does not treat iPad, iPhone, Android or Windows as a Mac desktop", () => {
    expect(isMacDesktop({ userAgent: IPAD_DESKTOP, platform: "MacIntel", maxTouchPoints: 5 })).toBe(false);
    expect(isMacDesktop({ userAgent: IPHONE, platform: "iPhone", maxTouchPoints: 5 })).toBe(false);
    expect(isMacDesktop({ userAgent: ANDROID_CHROME, platform: "Linux armv8l", maxTouchPoints: 5 })).toBe(false);
    expect(isMacDesktop({ userAgent: WINDOWS_EDGE, platform: "Win32", maxTouchPoints: 0 })).toBe(false);
  });

  it("chooses the right platform tip", () => {
    expect(tipPlatformFor({ userAgent: WINDOWS_EDGE, platform: "Win32" })).toBe("windows");
    expect(tipPlatformFor({ userAgent: MAC_CHROME, platform: "MacIntel", maxTouchPoints: 0 })).toBe("mac");
    expect(tipPlatformFor({ userAgent: IPAD_DESKTOP, platform: "MacIntel", maxTouchPoints: 5 })).toBeNull();
    expect(tipPlatformFor({ userAgent: ANDROID_CHROME })).toBeNull();
  });
});

describe("Mac tip timing", () => {
  const macTracker = () =>
    new WindowsTipTracker(true, { showProcessingTip: false });

  it("never shows just because the browser reports microphone processing", () => {
    const tracker = macTracker();
    tracker.start(0, true);
    expect(tracker.observe({ listening: true, locked: false, now: 100 })).toBeNull();
    expect(tracker.observe({ listening: true, locked: false, now: WINDOWS_TIP_DELAY_MS - 1 })).toBeNull();
  });

  it("shows the no-note tip after about 4.5 s without a locked note", () => {
    const tracker = macTracker();
    tracker.start(0, true);
    expect(tracker.observe({ listening: true, locked: false, now: WINDOWS_TIP_DELAY_MS + 10 })).toBe("no-note");
  });

  it("hides after a steady lock and stays dismissible", () => {
    const tracker = macTracker();
    tracker.start(0, false);
    for (let i = 0; i < 6; i++) tracker.observe({ listening: true, locked: true, now: 5000 + i * 16 });
    expect(tracker.observe({ listening: true, locked: false, now: 9000 })).toBeNull();
    const other = macTracker();
    other.start(0, false);
    other.dismiss();
    expect(other.observe({ listening: true, locked: false, now: 9000 })).toBeNull();
  });
});

describe("chord page tip behaviour", () => {
  it("treats one analysed strum with notes heard as a steady lock", () => {
    const tracker = new WindowsTipTracker(true, { steadyLockReadings: 1 });
    tracker.start(0, false);
    expect(tracker.observe({ listening: true, locked: false, now: 4600 })).toBe("no-note");
    expect(tracker.observe({ listening: true, locked: true, now: 5000 })).toBeNull();
    expect(tracker.observe({ listening: true, locked: false, now: 9000 })).toBeNull();
  });

  it("keeps the Windows processing tip on chord pages", () => {
    const tracker = new WindowsTipTracker(true, { steadyLockReadings: 1 });
    tracker.start(0, true);
    expect(tracker.observe({ listening: true, locked: false, now: 10 })).toBe("processing");
  });

  it("is wired into the chord checker pages and keeps the tuner wiring", () => {
    expect(chordsPageSource).toContain('createWindowsTip(errorEl, undefined, { mode: "chords" })');
    expect(chordsPageSource).toContain("platformTip.started(engine.micProcessingState.processingEnabled)");
    expect(chordsPageSource).toContain("platformTip.reading(true, analysis.ringingCount > 0)");
    expect(chordsPageSource).toContain("platformTip.stopped()");
    for (const source of [mainSource, chromaticSource]) {
      expect(source).toContain("createWindowsTip(errorEl)");
    }
  });

  it("uses the suggested Mac wording and keeps the Windows wording", () => {
    expect(windowsTipSource).toContain(
      "Not picking up notes? On a Mac, open Control Center, click Mic Mode and choose Standard, or play closer to the mic.",
    );
    expect(windowsTipSource).toContain(
      "Not picking up notes well? On Windows, turn off Audio Enhancements in Sound settings, or play closer to the mic.",
    );
  });

});
