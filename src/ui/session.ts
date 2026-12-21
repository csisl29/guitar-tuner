export const SILENCE_STOP_MS = 60_000;
export const IN_TUNE_HOLD_MS = 1_000;

/** Tracks silence auto-stop and the 1-second in-tune lock for checkmarks. */
export class TuneSession {
  private lastNoteAt = 0;
  private inTuneSince: number | null = null;
  private listening = false;

  start(now: number): void {
    this.listening = true;
    this.lastNoteAt = now;
    this.inTuneSince = null;
  }

  stop(): void {
    this.listening = false;
    this.inTuneSince = null;
  }

  noteHeard(now: number): void {
    this.lastNoteAt = now;
  }

  shouldAutoStop(now: number, silenceMs = SILENCE_STOP_MS): boolean {
    return this.listening && now - this.lastNoteAt >= silenceMs;
  }

  /**
   * Returns true once the active string has stayed in tune for holdMs.
   * Leaving in-tune resets the timer so a brief flash does not earn a check.
   */
  updateInTune(inTune: boolean, now: number, holdMs = IN_TUNE_HOLD_MS): boolean {
    if (!inTune) {
      this.inTuneSince = null;
      return false;
    }
    if (this.inTuneSince === null) {
      this.inTuneSince = now;
      return false;
    }
    return now - this.inTuneSince >= holdMs;
  }
}
