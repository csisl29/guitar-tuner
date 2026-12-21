import { describe, expect, it } from "vitest";
import { ONSET_SETTLE_MS, OnsetSettler } from "../src/pitch/onset";
import {
  HOLD_MS,
  MEDIAN_WINDOW,
  NoiseGate,
  OUTLIER_CONFIRM_FRAMES,
  PitchSmoother,
} from "../src/pitch/smooth";
import {
  IN_TUNE_CENTS,
  IN_TUNE_EXIT_CENTS,
  tuneAction,
  tuneCallout,
  tuneStatus,
  type TuneStatus,
} from "../src/pitch/notes";

describe("pitch smoother hold and attack", () => {
  it("locks onto the first confident cents reading immediately", () => {
    const smoother = new PitchSmoother();
    expect(smoother.smoothCents(-18, 1, 0)).toBe(-18);
  });

  it("damps a nearby reading without jumping most of the way in one frame", () => {
    const smoother = new PitchSmoother();
    smoother.smoothCents(-20, 1, 0);
    const next = smoother.smoothCents(-4, 1, 20);
    expect(next).toBeGreaterThan(-20);
    expect(next).toBeLessThan(-10);
  });

  it("holds the last reading after the pluck decays, then drops to idle", () => {
    const smoother = new PitchSmoother();
    smoother.smoothCents(9, 2, 1000);
    expect(smoother.holdCents(1000 + HOLD_MS - 1)).toBe(9);
    expect(smoother.holdCents(1000 + HOLD_MS + 1)).toBeNull();
  });

  it("does not slide a held sharp reading toward in-tune after the hold expires", () => {
    const smoother = new PitchSmoother();
    smoother.smoothCents(16, 0, 0);
    expect(smoother.holdCents(HOLD_MS + 5)).toBeNull();
    expect(smoother.holdCents(HOLD_MS + 25)).toBeNull();
  });

  it("clears the median window on a new pluck so the attack is not averaged with decay", () => {
    const smoother = new PitchSmoother(3);
    smoother.pushFrequency(110);
    smoother.pushFrequency(110);
    smoother.pushFrequency(110);
    smoother.noteOnset();
    expect(smoother.pushFrequency(112)).toBe(112);
  });

  it("uses a 7-sample median so one wild frequency cannot dominate", () => {
    expect(MEDIAN_WINDOW).toBe(7);
    const smoother = new PitchSmoother();
    for (let i = 0; i < 6; i++) {
      smoother.pushFrequency(110);
    }
    expect(smoother.pushFrequency(180)).toBe(110);
  });
});

describe("outlier rejection", () => {
  it("ignores a single glitch frame amid a steady flat reading", () => {
    const smoother = new PitchSmoother();
    let status: TuneStatus = "idle";
    let cents = smoother.smoothCents(-20, 0, 0);
    status = tuneStatus(cents, status);

    for (let t = 16; t <= 80; t += 16) {
      cents = smoother.smoothCents(-20, 0, t);
      status = tuneStatus(cents, status);
    }

    cents = smoother.smoothCents(40, 0, 96);
    status = tuneStatus(cents, status);
    expect(cents).toBeLessThan(-8);
    expect(status).toBe("flat");

    for (let t = 112; t <= 176; t += 16) {
      cents = smoother.smoothCents(-20, 0, t);
      status = tuneStatus(cents, status);
      expect(status).toBe("flat");
    }
  });

  it("commits a real tuning change after consecutive agreeing frames", () => {
    const smoother = new PitchSmoother();
    let status: TuneStatus = "idle";
    let cents = smoother.smoothCents(-20, 0, 0);
    status = tuneStatus(cents, status);
    expect(status).toBe("flat");

    for (let i = 1; i < OUTLIER_CONFIRM_FRAMES; i++) {
      cents = smoother.smoothCents(15, 0, i * 16);
      status = tuneStatus(cents, status);
      expect(status).toBe("flat");
    }

    cents = smoother.smoothCents(15, 0, OUTLIER_CONFIRM_FRAMES * 16);
    status = tuneStatus(cents, status);
    expect(cents).toBeGreaterThan(8);
    expect(status).toBe("sharp");
  });
});

describe("onset settle", () => {
  it("starts a 120 ms settle window on a pluck and ignores sustain RMS wobble", () => {
    const onset = new OnsetSettler();
    expect(onset.observe(0.04, 0.003, 0)).toBe(true);
    expect(onset.isSettling(0)).toBe(true);
    expect(onset.isSettling(ONSET_SETTLE_MS - 1)).toBe(true);
    expect(onset.observe(0.08, 0.04, 40)).toBe(false);
    expect(onset.isSettling(ONSET_SETTLE_MS)).toBe(false);
    expect(onset.observe(0.03, 0.028, ONSET_SETTLE_MS + 16)).toBe(false);
  });

  it("never reports Too sharp for a +18 cent attack that settles to -15 cents", () => {
    const onset = new OnsetSettler();
    const smoother = new PitchSmoother();
    let lastRms = 0.002;
    let status: TuneStatus = "idle";
    const seen: TuneStatus[] = [];

    for (let t = 0; t <= 280; t += 16) {
      const attacking = t <= 100;
      const rms = t === 0 ? 0.05 : attacking ? 0.04 : 0.03;
      if (onset.observe(rms, lastRms, t)) {
        smoother.noteOnset();
      }
      lastRms = rms;

      if (onset.isSettling(t)) {
        const held = smoother.holdCents(t);
        status = tuneStatus(held, status);
        seen.push(status);
        continue;
      }

      const cents = smoother.smoothCents(attacking ? 18 : -15, 0, t);
      status = tuneStatus(cents, status);
      seen.push(status);
    }

    expect(seen).not.toContain("sharp");
    expect(status).toBe("flat");
  });
});

describe("noise gate", () => {
  it("stays closed on quiet hiss", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.002, 0.9)).toBe(false);
  });

  it("opens on a clear plucked note", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.04, 0.88)).toBe(true);
  });

  it("opens on a quieter laptop-level note", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.003, 0.86)).toBe(true);
  });

  it("uses hysteresis so a decaying acoustic tail can keep the gate open", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.05, 0.9)).toBe(true);
    expect(gate.isOpen(0.007, 0.66)).toBe(true);
  });

  it("closes again once the tail is too quiet or unclear", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.05, 0.9)).toBe(true);
    expect(gate.isOpen(0.002, 0.4)).toBe(false);
  });

  it("does not ratchet the noise floor up on a loud low-clarity attack", () => {
    const gate = new NoiseGate();
    expect(gate.isOpen(0.25, 0.3)).toBe(false);
    expect(gate.isOpen(0.01, 0.85)).toBe(true);
  });
});

describe("tune callouts", () => {
  it("labels flat, sharp, and in-tune readings clearly", () => {
    expect(tuneStatus(-12)).toBe("flat");
    expect(tuneCallout("flat")).toBe("Tighten ↑");
    expect(tuneAction("flat")).toBe("Tighten the peg");

    expect(tuneStatus(11)).toBe("sharp");
    expect(tuneCallout("sharp")).toBe("Loosen ↓");
    expect(tuneAction("sharp")).toBe("Loosen the peg");

    expect(tuneStatus(2)).toBe("in-tune");
    expect(tuneCallout("in-tune")).toBe("In tune ✓");
    expect(tuneAction("idle")).toBe("");
  });

  it("enters in-tune at ±8 cents and leaves only after ±10 cents", () => {
    expect(IN_TUNE_CENTS).toBe(8);
    expect(IN_TUNE_EXIT_CENTS).toBe(10);

    expect(tuneStatus(8)).toBe("in-tune");
    expect(tuneStatus(-8)).toBe("in-tune");
    expect(tuneStatus(8.1)).toBe("sharp");
    expect(tuneStatus(-8.1)).toBe("flat");

    expect(tuneStatus(9, "in-tune")).toBe("in-tune");
    expect(tuneStatus(-10, "in-tune")).toBe("in-tune");
    expect(tuneStatus(10, "in-tune")).toBe("in-tune");
    expect(tuneStatus(10.1, "in-tune")).toBe("sharp");
    expect(tuneStatus(-10.1, "in-tune")).toBe("flat");

    expect(tuneStatus(9, "flat")).toBe("sharp");
    expect(tuneStatus(-9, "sharp")).toBe("flat");
  });
});
