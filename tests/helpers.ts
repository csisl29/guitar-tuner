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
  options: { missingFundamental?: boolean; amplitude?: number } = {},
): Float32Array {
  const amplitude = options.amplitude ?? 0.4;
  const harmonics = options.missingFundamental
    ? [
        { n: 2, gain: 0.7 },
        { n: 3, gain: 0.35 },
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
      buffer[i] = buffer[i]! + amplitude * harmonic.gain * Math.sin(step * i);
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
