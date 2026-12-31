import {
  CHORD_THRESHOLDS,
  analyzeChordSpectrum,
  createStrumHistory,
  dbToLinearMagnitudes,
  resetStrumHistory,
  type ChordAnalysis,
  type StrumHistory,
} from "./analyze";
import { type ChordVoicing } from "./catalog";

export type ListenPhase = "idle" | "waiting" | "capturing" | "cooldown";

export interface ChordSessionOptions {
  getTap: () => { context: AudioContext; source: AudioNode } | null;
  getTarget: () => ChordVoicing;
  onPhase: (phase: ListenPhase) => void;
  onResult: (analysis: ChordAnalysis) => void;
}

const RMS_TAIL_SAMPLES = 1024;
const ONSET_MIN_RMS = 0.007;
const ONSET_RATIO = 1.85;
const ONSET_JUMP_RATIO = 1.55;
const RETRIGGER_MIN_RMS = 0.010;
const RETRIGGER_JUMP_RATIO = 1.6;
const CAPTURE_START_MS = 80;
const CAPTURE_END_MS = 700;
const CAPTURE_EARLY_DECAY_MS = 450;
const MIN_CAPTURE_FRAMES = 6;
const COOLDOWN_MS = 450;
const COOLDOWN_MAX_MS = 900;

/**
 * Attaches a read-only 16384-point AnalyserNode to the existing microphone
 * source tap, detects each strum onset using the most recent time-domain tail,
 * accumulates a top-2 peak-hold spectrum over 80–700 ms, and applies
 * consecutive-strum confirmation before emitting a ChordAnalysis result.
 */
export class ChordListener {
  private readonly options: ChordSessionOptions;
  private analyser: AnalyserNode | null = null;
  private connectedSource: AudioNode | null = null;
  private timeBuf: Float32Array<ArrayBuffer> | null = null;
  private freqDbBuf: Float32Array<ArrayBuffer> | null = null;
  private top1Mags: Float32Array | null = null;
  private top2Mags: Float32Array | null = null;
  private frameCount = 0;
  private phase: ListenPhase = "idle";
  private onsetAt = 0;
  private resultAt = 0;
  private noiseFloorRms = 0.003;
  private noiseInitialized = false;
  private prevRms = 0;
  private raf = 0;
  private active = false;
  private readonly history: StrumHistory = createStrumHistory();

  constructor(options: ChordSessionOptions) {
    this.options = options;
  }

  start(): boolean {
    if (this.active) return true;
    const tap = this.options.getTap();
    if (!tap) return false;

    const analyser = tap.context.createAnalyser();
    analyser.fftSize = CHORD_THRESHOLDS.fftSize;
    analyser.smoothingTimeConstant = 0;
    tap.source.connect(analyser);

    this.analyser = analyser;
    this.connectedSource = tap.source;
    // Allocate the full fftSize buffer so we always read the newest tail samples,
    // avoiding the ~300 ms lag of reading a smaller prefix from a 16384-point node.
    this.timeBuf = new Float32Array(new ArrayBuffer(analyser.fftSize * 4));
    this.freqDbBuf = new Float32Array(new ArrayBuffer(analyser.frequencyBinCount * 4));
    this.top1Mags = new Float32Array(analyser.frequencyBinCount);
    this.top2Mags = new Float32Array(analyser.frequencyBinCount);
    this.frameCount = 0;
    this.noiseFloorRms = 0.003;
    this.noiseInitialized = false;
    this.prevRms = 0;
    resetStrumHistory(this.history, this.options.getTarget().id);
    this.active = true;
    this.setPhase("waiting");
    this.tick();
    return true;
  }

  stop(): void {
    this.active = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (this.connectedSource && this.analyser) {
      try {
        this.connectedSource.disconnect(this.analyser);
      } catch {
        // Already disconnected.
      }
    }
    this.analyser = null;
    this.connectedSource = null;
    this.timeBuf = null;
    this.freqDbBuf = null;
    this.top1Mags = null;
    this.top2Mags = null;
    resetStrumHistory(this.history, null);
    this.setPhase("idle");
  }

  resetForStrum(): void {
    resetStrumHistory(this.history, this.options.getTarget().id);
    if (!this.active) return;
    this.frameCount = 0;
    this.top1Mags?.fill(0);
    this.top2Mags?.fill(0);
    this.setPhase("waiting");
  }

  private setPhase(phase: ListenPhase): void {
    if (this.phase !== phase) {
      this.phase = phase;
      this.options.onPhase(phase);
    }
  }

  private beginCapture(now: number): void {
    this.onsetAt = now;
    this.frameCount = 0;
    this.top1Mags?.fill(0);
    this.top2Mags?.fill(0);
    this.setPhase("capturing");
  }

  private computeRecentRms(): number {
    if (!this.analyser || !this.timeBuf) return 0;
    this.analyser.getFloatTimeDomainData(this.timeBuf);
    const start = Math.max(0, this.timeBuf.length - RMS_TAIL_SAMPLES);
    const count = this.timeBuf.length - start;
    let sum = 0;
    for (let i = start; i < this.timeBuf.length; i++) {
      const v = this.timeBuf[i] ?? 0;
      sum += v * v;
    }
    return count > 0 ? Math.sqrt(sum / count) : 0;
  }

  private finalizeCapture(now: number): void {
    if (!this.analyser || !this.top1Mags || !this.top2Mags) return;
    const len = this.top1Mags.length;
    const combined = new Float32Array(len);
    if (this.frameCount >= 3) {
      for (let i = 0; i < len; i++) {
        combined[i] = 0.5 * (this.top1Mags[i]! + this.top2Mags[i]!);
      }
    } else {
      combined.set(this.top1Mags);
    }

    const sampleRate = this.analyser.context.sampleRate;
    const analysis = analyzeChordSpectrum(
      combined,
      sampleRate,
      this.analyser.fftSize,
      this.options.getTarget(),
      undefined,
      this.history,
    );
    this.resultAt = now;
    this.setPhase("cooldown");
    this.options.onResult(analysis);
  }

  private tick = (): void => {
    if (!this.active || !this.analyser || !this.freqDbBuf || !this.top1Mags || !this.top2Mags) {
      return;
    }

    const now = performance.now();
    const rms = this.computeRecentRms();

    if (!this.noiseInitialized) {
      this.noiseFloorRms = Math.min(Math.max(rms, 0.0015), 0.012);
      this.prevRms = rms;
      this.noiseInitialized = true;
    }

    if (this.phase === "waiting") {
      const isJump =
        rms >= ONSET_MIN_RMS &&
        (rms >= this.noiseFloorRms * ONSET_RATIO || rms >= this.prevRms * ONSET_JUMP_RATIO);
      if (isJump) {
        this.beginCapture(now);
      } else {
        this.noiseFloorRms = this.noiseFloorRms * 0.90 + Math.min(rms, 0.015) * 0.10;
      }
    } else if (this.phase === "capturing") {
      const sinceOnset = now - this.onsetAt;
      if (sinceOnset >= CAPTURE_START_MS) {
        this.analyser.getFloatFrequencyData(this.freqDbBuf);
        const lin = dbToLinearMagnitudes(this.freqDbBuf);
        for (let i = 0; i < lin.length; i++) {
          const v = lin[i] ?? 0;
          const t1 = this.top1Mags[i]!;
          if (v >= t1) {
            this.top2Mags[i] = t1;
            this.top1Mags[i] = v;
          } else if (v > this.top2Mags[i]!) {
            this.top2Mags[i] = v;
          }
        }
        this.frameCount++;

        const quietThreshold = Math.max(ONSET_MIN_RMS * 0.5, this.noiseFloorRms * 1.25);
        const earlyDecay =
          sinceOnset >= CAPTURE_EARLY_DECAY_MS &&
          this.frameCount >= MIN_CAPTURE_FRAMES &&
          rms < quietThreshold;
        const windowComplete =
          sinceOnset >= CAPTURE_END_MS && this.frameCount >= MIN_CAPTURE_FRAMES;

        if (earlyDecay || windowComplete) {
          this.finalizeCapture(now);
        }
      }
    } else if (this.phase === "cooldown") {
      const elapsed = now - this.resultAt;
      if (elapsed >= COOLDOWN_MS) {
        const settled =
          rms < Math.max(ONSET_MIN_RMS * 0.85, this.noiseFloorRms * 1.35) ||
          elapsed >= COOLDOWN_MAX_MS;
        if (rms >= RETRIGGER_MIN_RMS && rms >= this.prevRms * RETRIGGER_JUMP_RATIO) {
          this.beginCapture(now);
        } else if (settled) {
          this.noiseFloorRms = Math.min(Math.max(rms, 0.0015), 0.012);
          this.setPhase("waiting");
        }
      }
    }

    this.prevRms = rms;
    this.raf = requestAnimationFrame(this.tick);
  };
}
