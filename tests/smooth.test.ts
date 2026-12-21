import { describe, expect, it } from "vitest";
import { HOLD_MS, NoiseGate, PitchSmoother } from "../src/pitch/smooth";
import { tuneAction, tuneCallout, tuneStatus } from "../src/pitch/notes";

describe("pitch smoother hold and attack", () => {
  it("locks onto the first confident cents reading immediately", () => {
    const smoother = new PitchSmoother();
    expect(smoother.smoothCents(-18, 1, 0)).toBe(-18);
  });

  it("follows a new reading faster than the old heavy damping", () => {
    const smoother = new PitchSmoother();
    smoother.smoothCents(-20, 1, 0);
    const next = smoother.smoothCents(-4, 1, 20);
    expect(next).toBeGreaterThan(-12);
    expect(next).toBeLessThan(-4);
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
    expect(tuneCallout("flat")).toBe("Too flat");
    expect(tuneAction("flat")).toBe("Tune up");

    expect(tuneStatus(11)).toBe("sharp");
    expect(tuneCallout("sharp")).toBe("Too sharp");
    expect(tuneAction("sharp")).toBe("Tune down");

    expect(tuneStatus(2)).toBe("in-tune");
    expect(tuneCallout("in-tune")).toBe("In tune");
    expect(tuneAction("idle")).toBe("");
  });
});
