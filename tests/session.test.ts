import { describe, expect, it } from "vitest";
import { STANDARD_STRINGS, tuneAction, tuneCallout } from "../src/pitch/notes";
import { IN_TUNE_HOLD_MS, SILENCE_STOP_MS, TuneSession } from "../src/ui/session";

describe("beginner labels and callouts", () => {
  it("labels strings so low E and high E are easy to tell apart", () => {
    expect(STANDARD_STRINGS.map((guitarString) => guitarString.casual)).toEqual([
      "6 · Thick E",
      "5 · A",
      "4 · D",
      "3 · G",
      "2 · B",
      "1 · Thin e",
    ]);
  });

  it("uses tighten, loosen, and in-tune action words", () => {
    expect(tuneCallout("flat")).toBe("Tighten ↑");
    expect(tuneAction("flat")).toBe("Tighten the peg");
    expect(tuneCallout("sharp")).toBe("Loosen ↓");
    expect(tuneAction("sharp")).toBe("Loosen the peg");
    expect(tuneCallout("in-tune")).toBe("In tune ✓");
    expect(tuneAction("in-tune")).toBe("This string is ready");
    expect(tuneCallout("idle")).toBe(
      "Select a string below, then pluck it on your guitar",
    );
  });
});

describe("tune session", () => {
  it("auto-stops after 60 seconds without a valid note", () => {
    const session = new TuneSession();
    session.start(0);
    session.noteHeard(5_000);
    expect(session.shouldAutoStop(5_000 + SILENCE_STOP_MS - 1)).toBe(false);
    expect(session.shouldAutoStop(5_000 + SILENCE_STOP_MS)).toBe(true);
  });

  it("does not auto-stop before listening starts", () => {
    const session = new TuneSession();
    expect(session.shouldAutoStop(SILENCE_STOP_MS + 10)).toBe(false);
  });

  it("marks a string only after it stays in tune for about 1 second", () => {
    const session = new TuneSession();
    session.start(0);
    expect(session.updateInTune(true, 0)).toBe(false);
    expect(session.updateInTune(true, IN_TUNE_HOLD_MS - 1)).toBe(false);
    expect(session.updateInTune(true, IN_TUNE_HOLD_MS)).toBe(true);
  });

  it("resets the in-tune hold if the string leaves the in-tune zone", () => {
    const session = new TuneSession();
    session.start(0);
    expect(session.updateInTune(true, 0)).toBe(false);
    expect(session.updateInTune(false, 400)).toBe(false);
    expect(session.updateInTune(true, 500)).toBe(false);
    expect(session.updateInTune(true, 500 + IN_TUNE_HOLD_MS)).toBe(true);
  });
});
