import { detectPitchYin, computeRms } from "../pitch/yin";
import { matchGuitarString, type StringMatch } from "../pitch/match";
import { NoiseGate, PitchSmoother } from "../pitch/smooth";
import { stringFrequency, type GuitarString } from "../pitch/notes";

export interface TunerReading {
  match: StringMatch | null;
  cents: number | null;
  frequency: number | null;
  rms: number;
  listening: boolean;
  playingTone: boolean;
}

export interface EngineCallbacks {
  onReading: (reading: TunerReading) => void;
  onError: (message: string) => void;
}

const ANALYSIS_INTERVAL_MS = 20;
const ONSET_RMS_RATIO = 2.1;
const ONSET_RMS_MIN = 0.018;

export class TunerEngine {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timeDomain: Float32Array<ArrayBuffer> | null = null;
  private raf = 0;
  private lastAnalysis = 0;
  private running = false;
  private playingTone = false;
  private lockedIndex: number | null = null;
  private a4 = 440;
  private lastMatch: StringMatch | null = null;
  private lastFrequency: number | null = null;
  private lastRms = 0;
  private toneNodes: AudioNode[] = [];
  private toneTimeout = 0;
  private readonly smoother = new PitchSmoother();
  private readonly gate = new NoiseGate();
  private readonly callbacks: EngineCallbacks;

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
  }

  get isRunning(): boolean {
    return this.running;
  }

  setA4(a4: number): void {
    this.a4 = a4;
  }

  setLockedIndex(index: number | null): void {
    this.lockedIndex = index;
    this.smoother.reset();
  }

  async start(): Promise<void> {
    if (this.running) {
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("This browser cannot access the microphone.");
    }

    const context = await this.ensureContext();
    if (context.state === "suspended") {
      await context.resume();
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
        },
        video: false,
      });
    } catch (error) {
      throw new Error(micErrorMessage(error));
    }

    this.mediaStream = stream;
    this.source = context.createMediaStreamSource(stream);
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 4096;
    this.analyser.smoothingTimeConstant = 0;
    this.source.connect(this.analyser);
    this.timeDomain = new Float32Array(this.analyser.fftSize);

    this.smoother.reset();
    this.gate.reset();
    this.lastMatch = null;
    this.lastFrequency = null;
    this.lastRms = 0;
    this.running = true;
    this.lastAnalysis = 0;
    this.loop(performance.now());
  }

  stop(): void {
    this.running = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.stopTone();
    this.source?.disconnect();
    this.analyser?.disconnect();
    this.mediaStream?.getTracks().forEach((track) => track.stop());
    this.source = null;
    this.analyser = null;
    this.mediaStream = null;
    this.timeDomain = null;
    this.smoother.reset();
    this.gate.reset();
    this.lastMatch = null;
    this.lastFrequency = null;
    this.lastRms = 0;
  }

  async playReferenceTone(guitarString: GuitarString): Promise<void> {
    const context = await this.ensureContext();
    if (context.state === "suspended") {
      await context.resume();
    }

    this.stopTone();
    this.playingTone = true;

    const now = context.currentTime;
    const frequency = stringFrequency(guitarString, this.a4);
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.22, now + 0.02);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);
    master.connect(context.destination);

    const harmonics = [
      { ratio: 1, gain: 1 },
      { ratio: 2, gain: 0.38 },
      { ratio: 3, gain: 0.16 },
      { ratio: 4, gain: 0.08 },
    ];

    const nodes: AudioNode[] = [master];
    for (const harmonic of harmonics) {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(frequency * harmonic.ratio, now);
      gain.gain.setValueAtTime(harmonic.gain, now);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 1.75);
      nodes.push(osc, gain);
    }

    this.toneNodes = nodes;
    this.toneTimeout = window.setTimeout(() => {
      this.playingTone = false;
      this.toneNodes = [];
    }, 1800);
  }

  stopTone(): void {
    if (this.toneTimeout) {
      window.clearTimeout(this.toneTimeout);
      this.toneTimeout = 0;
    }
    for (const node of this.toneNodes) {
      try {
        if ("stop" in node && typeof node.stop === "function") {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Oscillator may already have stopped.
      }
    }
    this.toneNodes = [];
    this.playingTone = false;
  }

  async dispose(): Promise<void> {
    this.stop();
    if (this.audioContext) {
      await this.audioContext.close();
      this.audioContext = null;
    }
  }

  private async ensureContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) {
        throw new Error("Web Audio is not supported in this browser.");
      }
      this.audioContext = new AudioContextCtor();
    }
    return this.audioContext;
  }

  private loop = (now: number): void => {
    if (!this.running) {
      return;
    }
    this.raf = requestAnimationFrame(this.loop);

    if (now - this.lastAnalysis < ANALYSIS_INTERVAL_MS) {
      const held = this.smoother.holdCents(now);
      this.callbacks.onReading({
        match: held === null ? null : this.lastMatch,
        cents: held,
        frequency: held === null ? null : this.lastFrequency,
        rms: this.lastRms,
        listening: true,
        playingTone: this.playingTone,
      });
      return;
    }
    this.lastAnalysis = now;
    this.analyze(now);
  };

  private emitHeld(now: number, rms: number): void {
    const held = this.smoother.holdCents(now);
    if (held === null) {
      this.lastMatch = null;
      this.lastFrequency = null;
    }
    this.callbacks.onReading({
      match: held === null ? null : this.lastMatch,
      cents: held,
      frequency: held === null ? null : this.lastFrequency,
      rms,
      listening: true,
      playingTone: false,
    });
  }

  private analyze(now: number): void {
    if (!this.analyser || !this.timeDomain || !this.audioContext) {
      return;
    }

    if (this.playingTone) {
      this.lastMatch = null;
      this.lastFrequency = null;
      this.callbacks.onReading({
        match: null,
        cents: null,
        frequency: null,
        rms: 0,
        listening: true,
        playingTone: true,
      });
      return;
    }

    this.analyser.getFloatTimeDomainData(this.timeDomain);
    const rms = computeRms(this.timeDomain);
    if (rms >= ONSET_RMS_MIN && rms > this.lastRms * ONSET_RMS_RATIO) {
      this.smoother.noteOnset();
    }
    this.lastRms = rms;
    const yin = detectPitchYin(this.timeDomain, this.audioContext.sampleRate, {
      minFreq: 50,
      maxFreq: 900,
      threshold: 0.15,
    });

    if (!yin || !this.gate.isOpen(rms, yin.clarity) || this.lockedIndex === null) {
      this.emitHeld(now, rms);
      return;
    }

    const stableFrequency = this.smoother.pushFrequency(yin.frequency);
    const match = matchGuitarString(stableFrequency, this.a4, this.lockedIndex);
    if (!match) {
      this.emitHeld(now, rms);
      return;
    }

    const cents = this.smoother.smoothCents(match.cents, match.index, now);
    this.lastMatch = match;
    this.lastFrequency = stableFrequency;
    this.callbacks.onReading({
      match,
      cents,
      frequency: stableFrequency,
      rms,
      listening: true,
      playingTone: false,
    });
  }
}

function micErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Microphone permission was denied. Allow the mic for this site in Chrome, then tap Start again.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "No microphone was found on this device.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "The microphone is busy or unavailable. Close other apps using it and try again.";
  }
  if (name === "SecurityError") {
    return "Microphone access needs a secure (HTTPS) page.";
  }
  if (name === "OverconstrainedError") {
    return "This microphone does not support the requested audio settings.";
  }
  return "Could not start the microphone. Check permissions and try again.";
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
