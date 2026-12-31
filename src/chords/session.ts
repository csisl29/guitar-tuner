import { CHORD_THRESHOLDS, analyzeChordSpectrum, dbToLinearMagnitudes, type ChordAnalysis } from "./analyze";
import { type ChordVoicing } from "./catalog";

export type ListenPhase = "idle" | "waiting" | "capturing" | "cooldown";

export interface ChordSessionOptions {
  getTap: () => { context: AudioContext; source: AudioNode } | null;
  getTarget: () => ChordVoicing;
  onPhase: (phase: ListenPhase) => void;
  onResult: (analysis: ChordAnalysis) => void;
}

const ONSET_MIN_RMS = 0.014;
const ONSET_RATIO = 2.0;
const RETRIGGER_MIN_RMS = 0.018;
const SETTLE_MS = 130;
const CAPTURE_FRAMES = 6;
const COOLDOWN_MS = 650;

/**
 * Attaches a read-only 16384-point AnalyserNode to the existing microphone
 * source tap, detects each strum onset, averages a short post-attack FFT
 * window, and emits a ChordAnalysis result.
 */
export class ChordListener {
  private readonly options: ChordSessionOptions;
  private analyser: AnalyserNode | null = null;
  private connectedSource: AudioNode | null = null;
  private timeBuf: Float32Array<ArrayBuffer> | null = null;
  private freqDbBuf: Float32Array<ArrayBuffer> | null = null;
  private accumMags: Float32Array | null = null;
  private frameCount = 0;
  private phase: ListenPhase = "idle";
  private onsetAt = 0;
  private resultAt = 0;
  private noiseFloorRms = 0.004;
  private prevRms = 0;
  private raf = 0;
  private active = false;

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
    this.timeBuf = new Float32Array(new ArrayBuffer(2048 * 4));
    this.freqDbBuf = new Float32Array(new ArrayBuffer(analyser.frequencyBinCount * 4));
    this.accumMags = new Float32Array(analyser.frequencyBinCount);
    this.frameCount = 0;
    this.noiseFloorRms = 0.004;
    this.prevRms = 0;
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
    this.accumMags = null;
    this.setPhase("idle");
  }

  resetForStrum(): void {
    if (!this.active) return;
    this.frameCount = 0;
    this.accumMags?.fill(0);
    this.setPhase("waiting");
  }

  private setPhase(phase: ListenPhase): void {
    if (this.phase !== phase) {
      this.phase = phase;
      this.options.onPhase(phase);
    }
  }

  private computeRms(): number {
    if (!this.analyser || !this.timeBuf) return 0;
    this.analyser.getFloatTimeDomainData(this.timeBuf);
    let sum = 0;
    for (let i = 0; i < this.timeBuf.length; i++) {
      const v = this.timeBuf[i] ?? 0;
      sum += v * v;
    }
    return Math.sqrt(sum / this.timeBuf.length);
  }

  private tick = (): void => {
    if (!this.active || !this.analyser || !this.freqDbBuf || !this.accumMags) {
      return;
    }

    const now = performance.now();
    const rms = this.computeRms();

    if (this.phase === "waiting") {
      const isJump =
        rms >= ONSET_MIN_RMS &&
        (rms >= this.noiseFloorRms * ONSET_RATIO || rms >= this.prevRms * 1.7);
      if (isJump) {
        this.onsetAt = now;
        this.frameCount = 0;
        this.accumMags.fill(0);
        this.setPhase("capturing");
      } else {
        this.noiseFloorRms = this.noiseFloorRms * 0.92 + Math.min(rms, 0.02) * 0.08;
      }
    } else if (this.phase === "capturing") {
      if (now - this.onsetAt >= SETTLE_MS) {
        this.analyser.getFloatFrequencyData(this.freqDbBuf);
        const lin = dbToLinearMagnitudes(this.freqDbBuf);
        for (let i = 0; i < lin.length; i++) {
          this.accumMags[i] = (this.accumMags[i] ?? 0) + (lin[i] ?? 0);
        }
        this.frameCount++;

        if (this.frameCount >= CAPTURE_FRAMES) {
          const avg = new Float32Array(this.accumMags.length);
          const inv = 1 / this.frameCount;
          for (let i = 0; i < avg.length; i++) {
            avg[i] = (this.accumMags[i] ?? 0) * inv;
          }
          const sampleRate = this.analyser.context.sampleRate;
          const analysis = analyzeChordSpectrum(
            avg,
            sampleRate,
            this.analyser.fftSize,
            this.options.getTarget(),
          );
          this.resultAt = now;
          this.setPhase("cooldown");
          this.options.onResult(analysis);
        }
      }
    } else if (this.phase === "cooldown") {
      const elapsed = now - this.resultAt;
      if (elapsed >= COOLDOWN_MS) {
        if (rms < ONSET_MIN_RMS * 0.75) {
          this.noiseFloorRms = Math.max(0.002, rms);
          this.setPhase("waiting");
        } else if (rms >= RETRIGGER_MIN_RMS && rms >= this.prevRms * 1.85) {
          this.onsetAt = now;
          this.frameCount = 0;
          this.accumMags.fill(0);
          this.setPhase("capturing");
        }
      }
    }

    this.prevRms = rms;
    this.raf = requestAnimationFrame(this.tick);
  };
}
