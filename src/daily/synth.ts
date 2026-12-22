/** Render a short Karplus-Strong pluck so the daily page needs no audio files. */
export function renderPluck(
  sampleRate: number,
  frequency: number,
  durationSec: number,
): Float32Array {
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const period = Math.max(2, Math.round(sampleRate / Math.max(frequency, 40)));
  const delay = new Float32Array(period);
  for (let i = 0; i < period; i++) {
    delay[i] = Math.random() * 2 - 1;
  }

  const out = new Float32Array(length);
  let index = 0;
  const decay = 0.986;
  for (let i = 0; i < length; i++) {
    const current = delay[index]!;
    const next = delay[(index + 1) % period]!;
    const filtered = decay * 0.5 * (current + next);
    delay[index] = filtered;
    const envelope = Math.min(1, i / 24) * Math.exp((-2.4 * i) / length);
    out[i] = current * envelope * 0.55;
    index = (index + 1) % period;
  }
  return out;
}

export class MelodyPlayer {
  private context: AudioContext | null = null;
  private sources: AudioBufferSourceNode[] = [];
  private playing = false;

  get isPlaying(): boolean {
    return this.playing;
  }

  async unlock(): Promise<AudioContext> {
    if (!this.context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) {
        throw new Error("Web Audio is not supported in this browser.");
      }
      this.context = new Ctor();
    }
    if (this.context.state === "suspended") {
      await this.context.resume();
    }
    return this.context;
  }

  stop(): void {
    for (const source of this.sources) {
      try {
        source.stop();
      } catch {
        // Already stopped.
      }
      source.disconnect();
    }
    this.sources = [];
    this.playing = false;
  }

  async play(
    notes: readonly { frequency: number; startMs: number; durationMs: number }[],
    onNote?: (index: number) => void,
  ): Promise<void> {
    this.stop();
    const context = await this.unlock();
    this.playing = true;
    const startAt = context.currentTime + 0.04;

    notes.forEach((note, index) => {
      const durationSec = Math.max(0.28, note.durationMs / 1000);
      const samples = renderPluck(context.sampleRate, note.frequency, durationSec + 0.18);
      const buffer = context.createBuffer(1, samples.length, context.sampleRate);
      buffer.getChannelData(0).set(samples);
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = buffer;
      gain.gain.value = 0.9;
      source.connect(gain);
      gain.connect(context.destination);
      const when = startAt + note.startMs / 1000;
      source.start(when);
      source.stop(when + durationSec + 0.2);
      this.sources.push(source);
      window.setTimeout(() => {
        if (this.playing) {
          onNote?.(index);
        }
      }, 40 + note.startMs);
    });

    const last = notes[notes.length - 1];
    const totalMs = last ? last.startMs + last.durationMs + 180 : 0;
    await new Promise<void>((resolve) => {
      window.setTimeout(() => {
        this.playing = false;
        resolve();
      }, totalMs + 40);
    });
  }
}
