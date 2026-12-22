import { matchChromatic } from "../pitch/match";
import { centsOff, midiToFrequency } from "../pitch/notes";
import { pitchClassOf } from "./melody";

export const NOTE_STABLE_MS = 80;
export const NOTE_RELEASE_MS = 90;
export const MIN_NOTE_MS = 90;
export const SAME_NOTE_REARTICULATION_MS = 70;
export const CAPTURE_RMS_MIN = 0.004;

export interface PitchFrame {
  timeMs: number;
  frequency: number | null;
  rms: number;
}

export interface CapturedNote {
  pitchClass: number;
  name: string;
  midi: number;
  frequency: number;
  cents: number;
  onsetMs: number;
  durationMs: number;
}

interface ActiveNote {
  pitchClass: number;
  name: string;
  midi: number;
  frequencySum: number;
  frames: number;
  onsetMs: number;
  lastHeardMs: number;
  lastRms: number;
}

/**
 * Turns a stream of pitch frames into discrete melody notes.
 * Sustained or ringing tones stay one note until silence or a pitch-class change.
 * A fresh RMS attack can re-articulate the same pitch class.
 */
export class NoteSegmenter {
  private active: ActiveNote | null = null;
  private pending: ActiveNote | null = null;
  private silentSince: number | null = null;
  private readonly notes: CapturedNote[] = [];

  reset(): void {
    this.active = null;
    this.pending = null;
    this.silentSince = null;
    this.notes.length = 0;
  }

  get captured(): readonly CapturedNote[] {
    return this.notes;
  }

  observe(frame: PitchFrame, a4 = 440): CapturedNote | null {
    const heard = this.readPitch(frame, a4);

    if (!heard) {
      return this.onSilence(frame.timeMs);
    }

    this.silentSince = null;

    if (this.active && this.active.pitchClass === heard.pitchClass) {
      const reattack =
        frame.rms >= CAPTURE_RMS_MIN &&
        frame.rms > this.active.lastRms * 1.45 &&
        frame.timeMs - this.active.onsetMs >= SAME_NOTE_REARTICULATION_MS;
      if (reattack) {
        const committed = this.commit(frame.timeMs);
        this.beginPending(heard, frame);
        return committed;
      }
      this.active.frequencySum += heard.frequency;
      this.active.frames += 1;
      this.active.lastHeardMs = frame.timeMs;
      this.active.lastRms = frame.rms;
      this.pending = null;
      return null;
    }

    if (this.active && this.active.pitchClass !== heard.pitchClass) {
      if (!this.pending || this.pending.pitchClass !== heard.pitchClass) {
        this.beginPending(heard, frame);
        return null;
      }
      this.pending.frequencySum += heard.frequency;
      this.pending.frames += 1;
      this.pending.lastHeardMs = frame.timeMs;
      this.pending.lastRms = frame.rms;
      if (frame.timeMs - this.pending.onsetMs >= NOTE_STABLE_MS) {
        const committed = this.commit(this.pending.onsetMs);
        this.active = this.pending;
        this.pending = null;
        return committed;
      }
      return null;
    }

    if (!this.pending || this.pending.pitchClass !== heard.pitchClass) {
      this.beginPending(heard, frame);
      return null;
    }

    this.pending.frequencySum += heard.frequency;
    this.pending.frames += 1;
    this.pending.lastHeardMs = frame.timeMs;
    this.pending.lastRms = frame.rms;
    if (frame.timeMs - this.pending.onsetMs >= NOTE_STABLE_MS) {
      this.active = this.pending;
      this.pending = null;
    }
    return null;
  }

  finish(timeMs: number): CapturedNote | null {
    if (this.pending && timeMs - this.pending.onsetMs >= MIN_NOTE_MS) {
      this.active = this.pending;
      this.pending = null;
    }
    return this.commit(timeMs);
  }

  private onSilence(timeMs: number): CapturedNote | null {
    this.pending = null;
    if (!this.active) {
      this.silentSince = timeMs;
      return null;
    }
    if (this.silentSince === null) {
      this.silentSince = timeMs;
    }
    if (timeMs - this.silentSince >= NOTE_RELEASE_MS) {
      return this.commit(this.silentSince);
    }
    return null;
  }

  private beginPending(
    heard: { pitchClass: number; name: string; midi: number; frequency: number },
    frame: PitchFrame,
  ): void {
    this.pending = {
      pitchClass: heard.pitchClass,
      name: heard.name,
      midi: heard.midi,
      frequencySum: heard.frequency,
      frames: 1,
      onsetMs: frame.timeMs,
      lastHeardMs: frame.timeMs,
      lastRms: frame.rms,
    };
  }

  private commit(endMs: number): CapturedNote | null {
    const active = this.active;
    this.active = null;
    this.silentSince = null;
    if (!active) {
      return null;
    }
    const durationMs = Math.max(0, endMs - active.onsetMs);
    if (durationMs < MIN_NOTE_MS || active.frames < 2) {
      return null;
    }
    const frequency = active.frequencySum / active.frames;
    const target = midiToFrequency(active.midi);
    const note: CapturedNote = {
      pitchClass: active.pitchClass,
      name: active.name,
      midi: active.midi,
      frequency,
      cents: centsOff(frequency, target),
      onsetMs: active.onsetMs,
      durationMs,
    };
    this.notes.push(note);
    return note;
  }

  private readPitch(
    frame: PitchFrame,
    a4: number,
  ): { pitchClass: number; name: string; midi: number; frequency: number } | null {
    if (
      frame.frequency === null ||
      !Number.isFinite(frame.frequency) ||
      frame.frequency <= 0 ||
      frame.rms < CAPTURE_RMS_MIN
    ) {
      return null;
    }
    const match = matchChromatic(frame.frequency, a4);
    if (!match) {
      return null;
    }
    return {
      pitchClass: pitchClassOf(match.guitarString.midi),
      name: match.guitarString.name,
      midi: match.guitarString.midi,
      frequency: frame.frequency,
    };
  }
}

export function segmentFrames(frames: readonly PitchFrame[], a4 = 440): CapturedNote[] {
  const segmenter = new NoteSegmenter();
  for (const frame of frames) {
    segmenter.observe(frame, a4);
  }
  const last = frames[frames.length - 1];
  segmenter.finish(last ? last.timeMs + NOTE_RELEASE_MS : 0);
  return [...segmenter.captured];
}
