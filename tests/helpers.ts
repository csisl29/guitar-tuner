export function sineWave(
  frequency: number,
  sampleRate: number,
  length: number,
  amplitude = 0.45,
): Float32Array {
  const buffer = new Float32Array(length);
  const step = (2 * Math.PI * frequency) / sampleRate;
  for (let i = 0; i < length; i++) {
    buffer[i] = amplitude * Math.sin(step * i);
  }
  return buffer;
}

export function guitarWave(
  frequency: number,
  sampleRate: number,
  length: number,
  options: {
    missingFundamental?: boolean;
    strongSecondHarmonic?: boolean;
    amplitude?: number;
    decay?: boolean;
  } = {},
): Float32Array {
  const amplitude = options.amplitude ?? 0.4;
  const harmonics = options.missingFundamental
    ? [
        { n: 2, gain: 0.7 },
        { n: 3, gain: 0.35 },
        { n: 4, gain: 0.18 },
      ]
    : options.strongSecondHarmonic
      ? [
          { n: 1, gain: 0.45 },
          { n: 2, gain: 1 },
          { n: 3, gain: 0.4 },
          { n: 4, gain: 0.18 },
        ]
      : [
          { n: 1, gain: 1 },
          { n: 2, gain: 0.55 },
          { n: 3, gain: 0.28 },
          { n: 4, gain: 0.12 },
        ];

  const buffer = new Float32Array(length);
  for (const harmonic of harmonics) {
    const step = (2 * Math.PI * frequency * harmonic.n) / sampleRate;
    for (let i = 0; i < length; i++) {
      const envelope = options.decay ? Math.exp((-2.6 * i) / length) : 1;
      buffer[i] = buffer[i]! + amplitude * envelope * harmonic.gain * Math.sin(step * i);
    }
  }
  return buffer;
}

export function addNoise(buffer: Float32Array, amount: number): Float32Array {
  const out = new Float32Array(buffer.length);
  for (let i = 0; i < buffer.length; i++) {
    out[i] = buffer[i]! + (Math.random() * 2 - 1) * amount;
  }
  return out;
}

export function centsError(detected: number, expected: number): number {
  return 1200 * Math.log2(detected / expected);
}

export function concatBuffers(parts: Float32Array[]): Float32Array {
  const length = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Float32Array(length);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
