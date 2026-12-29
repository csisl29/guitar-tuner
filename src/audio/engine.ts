import {
  ANALYSIS_BUFFER_SIZE,
  DEFAULT_MAX_FREQUENCY,
  DEFAULT_MIN_FREQUENCY,
  computeRms,
  createPitchDetector,
  detectPitch,
  normalizeForDetection,
} from "../pitch/detect";
import { INSTRUMENTS, type InstrumentConfig } from "../instruments";
import { matchChromatic, matchSelectedString, type StringMatch } from "../pitch/match";
import { type TunerString } from "../pitch/notes";
import { OnsetSettler } from "../pitch/onset";
import { NoiseGate, PitchSmoother } from "../pitch/smooth";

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

/**
 * What the browser reports it is actually doing to the microphone signal.
 * null means the browser did not report that setting.
 */
export interface MicProcessingState {
  echoCancellation: boolean | null;
  noiseSuppression: boolean | null;
  autoGainControl: boolean | null;
  voiceIsolation: boolean | null;
  /** True when the browser reports at least one processing stage still on. */
  processingEnabled: boolean;
}

type ReportedMicSettings = MediaTrackSettings & { voiceIsolation?: boolean };

function reportedFlag(value: unknown): boolean | null {
  return typeof value === "boolean" ? value : null;
}

/**
 * Reads track.getSettings() after the microphone opens. Browsers should honour
 * the raw-capture constraints, but some still leave processing on, and this is
 * the only way the page can tell. Operating-system enhancements (for example
 * Windows "Audio Enhancements") are applied before the browser sees the audio
 * and are not reported here.
 */
export function readMicProcessing(
  settings: MediaTrackSettings | undefined,
): MicProcessingState {
  const reported = (settings ?? {}) as ReportedMicSettings;
  const state = {
    echoCancellation: reportedFlag(reported.echoCancellation),
    noiseSuppression: reportedFlag(reported.noiseSuppression),
    autoGainControl: reportedFlag(reported.autoGainControl),
    voiceIsolation: reportedFlag(reported.voiceIsolation),
  };
  return {
    ...state,
    processingEnabled: Object.values(state).some((value) => value === true),
  };
}

const DEFAULT_HIGHPASS_HZ = 55;
const DEFAULT_LOWPASS_HZ = 1200;

export class TunerEngine {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private highpass: BiquadFilterNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timeDomain: Float32Array<ArrayBuffer> | null = null;
  private detector = createPitchDetector(ANALYSIS_BUFFER_SIZE);
  private raf = 0;
  private running = false;
  private deviceId: string | undefined;
  private micProcessing: MicProcessingState = readMicProcessing(undefined);
  private lockedIndex: number | null = null;
  private strings: readonly TunerString[] = INSTRUMENTS["acoustic-guitar"].strings;
  private foldIndexes: ReadonlySet<number> = INSTRUMENTS["acoustic-guitar"].foldIndexes;
  private minFrequency = DEFAULT_MIN_FREQUENCY;
  private maxFrequency = DEFAULT_MAX_FREQUENCY;
  private bufferSize = ANALYSIS_BUFFER_SIZE;
  private highpassHz = DEFAULT_HIGHPASS_HZ;
  private lowpassHz = DEFAULT_LOWPASS_HZ;
  private chromatic = false;
  private a4 = 440;
  private lastMatch: StringMatch | null = null;
  private lastFrequency: number | null = null;
  private lastRms = 0;
  private readonly smoother = new PitchSmoother();
  private readonly gate = new NoiseGate();
  private readonly onset = new OnsetSettler();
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
    this.onset.reset();
  }

  setInstrument(instrument: InstrumentConfig): void {
    this.strings = instrument.strings;
    this.foldIndexes = instrument.foldIndexes;
    this.minFrequency = instrument.minFrequency;
    this.maxFrequency = instrument.maxFrequency;
    this.bufferSize = instrument.bufferSize;
    this.highpassHz = instrument.highpassHz;
    this.lowpassHz = instrument.lowpassHz;
    this.chromatic = Boolean(instrument.chromatic);
    this.smoother.reset();
    this.onset.reset();
  }

  /**
   * Read-only tap for the resonance (spectrum) view: the existing audio
   * context and microphone source node, or null while the mic is off.
   * The caller may connect its own analyser to the source; the pitch
   * detection chain is not changed.
   */
  getSpectrumTap(): { context: AudioContext; source: AudioNode } | null {
    if (!this.running || !this.audioContext || !this.source) {
      return null;
    }
    return { context: this.audioContext, source: this.source };
  }

  get activeDeviceId(): string | undefined {
    return this.deviceId;
  }

  /** Browser-reported processing on the active microphone (see readMicProcessing). */
  get micProcessingState(): MicProcessingState {
    return this.micProcessing;
  }

  async start(deviceId?: string): Promise<void> {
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
      stream = await openMicrophone(deviceId);
    } catch (error) {
      throw new Error(micErrorMessage(error));
    }

    const trackSettings = stream.getAudioTracks()[0]?.getSettings();
    this.deviceId = deviceId ?? trackSettings?.deviceId;
    this.micProcessing = readMicProcessing(trackSettings);
    this.mediaStream = stream;
    this.source = context.createMediaStreamSource(stream);
    this.highpass = context.createBiquadFilter();
    this.highpass.type = "highpass";
    this.highpass.frequency.value = this.highpassHz;
    this.highpass.Q.value = 0.707;
    this.lowpass = context.createBiquadFilter();
    this.lowpass.type = "lowpass";
    this.lowpass.frequency.value = this.lowpassHz;
    this.lowpass.Q.value = 0.707;
    this.analyser = context.createAnalyser();
    this.analyser.fftSize = this.bufferSize;
    this.analyser.smoothingTimeConstant = 0;
    this.source.connect(this.highpass);
    this.highpass.connect(this.lowpass);
    this.lowpass.connect(this.analyser);
    this.timeDomain = new Float32Array(this.analyser.fftSize);
    this.detector = createPitchDetector(this.analyser.fftSize);

    this.smoother.reset();
    this.gate.reset();
    this.onset.reset();
    this.lastMatch = null;
    this.lastFrequency = null;
    this.lastRms = 0;
    this.running = true;
    this.loop(performance.now());
  }

  stop(): void {
    this.running = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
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
    this.deviceId = undefined;
    this.micProcessing = readMicProcessing(undefined);
    this.smoother.reset();
    this.gate.reset();
    this.onset.reset();
    this.lastMatch = null;
    this.lastFrequency = null;
    this.lastRms = 0;
  }

  async switchMicrophone(deviceId: string): Promise<void> {
    if (!this.running || !this.audioContext) {
      this.deviceId = deviceId;
      return;
    }

    let stream: MediaStream;
    try {
      stream = await openMicrophone(deviceId);
    } catch (error) {
      throw new Error(micErrorMessage(error));
    }

    this.source?.disconnect();
    this.mediaStream?.getTracks().forEach((track) => track.stop());
    this.mediaStream = stream;
    this.deviceId = deviceId;
    this.micProcessing = readMicProcessing(stream.getAudioTracks()[0]?.getSettings());
    this.source = this.audioContext.createMediaStreamSource(stream);
    this.source.connect(this.highpass!);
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

    this.analyser.getFloatTimeDomainData(this.timeDomain);
    const rms = computeRms(this.timeDomain);
    if (this.onset.observe(rms, this.lastRms, now)) {
      this.smoother.noteOnset();
    }
    this.lastRms = rms;

    if (this.onset.isSettling(now) || (!this.chromatic && this.lockedIndex === null)) {
      this.emitHeld(now, rms);
      return;
    }

    const analysisBuffer = normalizeForDetection(this.timeDomain);
    const pitch = detectPitch(
      this.detector,
      analysisBuffer,
      this.audioContext.sampleRate,
      this.minFrequency,
      this.maxFrequency,
    );
    if (!pitch || !this.gate.isOpen(rms, pitch.clarity)) {
      this.emitHeld(now, rms);
      return;
    }

    const stableFrequency = this.smoother.pushFrequency(pitch.frequency);
    const match = this.chromatic
      ? matchChromatic(stableFrequency, this.a4)
      : matchSelectedString(
          stableFrequency,
          this.a4,
          this.lockedIndex ?? 0,
          this.strings,
          this.foldIndexes,
        );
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

type TunerAudioConstraints = MediaTrackConstraints & {
  voiceIsolation?: boolean;
};

export function micConstraints(
  deviceId?: string,
  includeVoiceIsolation = true,
): MediaTrackConstraints {
  const audio: TunerAudioConstraints = {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  };
  if (includeVoiceIsolation) {
    audio.voiceIsolation = false;
  }
  if (deviceId) {
    audio.deviceId = { exact: deviceId };
  }
  return audio;
}

async function openMicrophone(deviceId?: string): Promise<MediaStream> {
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: micConstraints(deviceId, true),
      video: false,
    });
  } catch (error) {
    const name = error instanceof DOMException ? error.name : "";
    if (name === "OverconstrainedError" || name === "TypeError") {
      return navigator.mediaDevices.getUserMedia({
        audio: micConstraints(deviceId, false),
        video: false,
      });
    }
    throw error;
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
