import {
  CHROMATIC_BUFFER_SIZE,
  CHROMATIC_HIGHPASS_HZ,
  CHROMATIC_LOWPASS_HZ,
  CHROMATIC_MAX_FREQUENCY,
  CHROMATIC_MIN_FREQUENCY,
  computeRms,
  createPitchDetector,
  detectPitch,
  normalizeForDetection,
} from "../pitch/detect";
import { NoiseGate } from "../pitch/smooth";
import { NoteSegmenter, type CapturedNote, type PitchFrame } from "./segment";

export interface ListenCallbacks {
  onNote: (note: CapturedNote, notes: readonly CapturedNote[]) => void;
  onError: (message: string) => void;
}

/**
 * Microphone listener for the daily challenge.
 * Reuses the repo pitch detector and chromatic matcher without changing tuner defaults.
 */
export class DailyListener {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private highpass: BiquadFilterNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timeDomain: Float32Array<ArrayBuffer> | null = null;
  private detector = createPitchDetector(CHROMATIC_BUFFER_SIZE);
  private raf = 0;
  private running = false;
  private readonly gate = new NoiseGate();
  private readonly segmenter = new NoteSegmenter();
  private readonly callbacks: ListenCallbacks;

  constructor(callbacks: ListenCallbacks) {
    this.callbacks = callbacks;
  }

  get isRunning(): boolean {
    return this.running;
  }

  get notes(): readonly CapturedNote[] {
    return this.segmenter.captured;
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
        },
        video: false,
      });
    } catch (error) {
      throw new Error(micErrorMessage(error));
    }

    this.mediaStream = stream;
    this.source = context.createMediaStreamSource(stream);
    this.highpass = context.createBiquadFilter();
    this.highpass.type = "highpass";
    this.highpass.frequency.value = CHROMATIC_HIGHPASS_HZ;
    this.highpass.Q.value = 0.707;
    this.lowpass = context.createBiquadFilter();
    this.lowpass.type = "lowpass";
    this.lowpass.frequency.value = CHROMATIC_LOWPASS_HZ;
    this.lowpass.Q.value = 0.707;
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = CHROMATIC_BUFFER_SIZE;
    this.analyser.smoothingTimeConstant = 0;
    this.source.connect(this.highpass);
    this.highpass.connect(this.lowpass);
    this.lowpass.connect(this.analyser);
    this.timeDomain = new Float32Array(this.analyser.fftSize);
    this.detector = createPitchDetector(this.analyser.fftSize);
    this.gate.reset();
    this.segmenter.reset();
    this.running = true;
    this.loop();
  }

  stop(): CapturedNote[] {
    this.running = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    this.segmenter.finish(performance.now());
    this.source?.disconnect();
    this.highpass?.disconnect();
    this.lowpass?.disconnect();
    this.analyser?.disconnect();
    this.mediaStream?.getTracks().forEach((track) => track.stop());
    this.source = null;
    this.highpass = null;
    this.lowpass = null;
    this.analyser = null;
    this.mediaStream = null;
    this.timeDomain = null;
    this.gate.reset();
    return [...this.segmenter.captured];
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
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) {
        throw new Error("Web Audio is not supported in this browser.");
      }
      this.audioContext = new Ctor();
    }
    return this.audioContext;
  }

  private loop = (): void => {
    if (!this.running) {
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
    this.analyze(performance.now());
  };

  private analyze(now: number): void {
    if (!this.analyser || !this.timeDomain || !this.audioContext) {
      return;
    }
    this.analyser.getFloatTimeDomainData(this.timeDomain);
    const rms = computeRms(this.timeDomain);
    const analysisBuffer = normalizeForDetection(this.timeDomain);
    const pitch = detectPitch(
      this.detector,
      analysisBuffer,
      this.audioContext.sampleRate,
      CHROMATIC_MIN_FREQUENCY,
      CHROMATIC_MAX_FREQUENCY,
    );
    const open = Boolean(pitch && this.gate.isOpen(rms, pitch.clarity));
    const frame: PitchFrame = {
      timeMs: now,
      frequency: open && pitch ? pitch.frequency : null,
      rms,
    };
    const note = this.segmenter.observe(frame);
    if (note) {
      this.callbacks.onNote(note, this.segmenter.captured);
    }
  }
}

function micErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Microphone permission was denied. Allow the mic for this site, then tap Play Back again.";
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
  return "Could not start the microphone. Check permissions and try again.";
}
