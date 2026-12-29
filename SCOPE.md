# Scope: true resonance (spectrum) view

## What changed

The old "bars" display only animated a row of bars from the cents number, so it looked a bit like resonance but did not analyse the sound. It has been replaced by a real spectrum view that analyses the live microphone audio.

- The small switch next to the note name now chooses **Dial** or **Resonance** on all five tuner pages (guitar, ukulele, baritone ukulele, guitalele, chromatic).
- **Dial stays the default.** Your choice is still remembered on the device under the same saved setting (`adfreetuner-display-mode`). Anyone who had picked the old bars view had "resonance" saved, so they now get the new spectrum view automatically. Nothing else needs migrating.
- The homepage Chromatic card now has the subtitle "Any note · Dial or resonance view".
- Bonus: on the guitar page at 320–350 px wide, "Guitar Tuner" no longer runs into the Acoustic/Electric switch. The title is slightly smaller only at those widths.

## How it works, in plain English

1. The tuner already takes the microphone sound and runs it through its pitch detection. The spectrum view adds a second "listener" (a Web Audio `AnalyserNode`) attached to the same microphone sound. It does not change or interrupt what the pitch detection receives.
2. The analyser splits the sound into its frequencies (an FFT). Loud frequencies show up as peaks: the note itself (the fundamental) and its harmonics (2×, 3×, 4× the frequency, and so on).
3. The graph is drawn on a logarithmic frequency axis, so each octave takes the same width. Ranges: guitar and guitalele 60 Hz–1.5 kHz, baritone ukulele 80 Hz–1.8 kHz, ukulele 150 Hz–2.5 kHz, chromatic 30 Hz–5 kHz. A few note names are labelled lightly along the bottom.
4. On string pages, a solid emerald **target** line marks the exact frequency of the selected string, and faint dashed lines mark its 2nd and 3rd harmonics. On chromatic, the target line is the nearest note to the pitch the tuner detected.
5. A dot marks the peak nearest the pitch the tuner detected. It uses the tuner's own result: green when in tune, blue when flat, orange when sharp, the same colours as the dial.
6. The cents reading is shown in the top-left corner (for example "−45 cents"), and the usual Tighten / Loosen / In tune message stays underneath, so you still know which way to turn the peg.
7. The curve is smoothed across neighbouring frequencies and the analyser's own smoothing, and the vertical scale adjusts slowly to the noise floor, so it stays calm rather than jittery.

## Tuning is unchanged

- A4 = 440 Hz, the ±8 / ±10 cent in-tune thresholds, the in-tune logic and everything in `src/pitch` are untouched.
- `src/audio/engine.ts` gained one small read-only getter, `getSpectrumTap()`, which returns the existing audio context and microphone source node (or null when the mic is off). No processing, constraints, buffer sizes or behaviour changed. The spectrum's analyser is connected to the source node as an extra output, which does not alter the signal going to the pitch detector.

## What it can and can't do

- **One string at a time.** It is designed for plucking a single string, like the rest of the tuner. If several strings ring together, you will see several peaks, and the dot follows the pitch the tuner detected.
- **Small offsets are hard to see.** On a log axis covering several octaves, a few cents is less than one pixel. The graph shows the big picture (which note, harmonics, noise); the cents number and the Tighten/Loosen message tell you the fine detail.
- **Noisy rooms.** Background noise raises the floor and adds bumps. The target line still helps you see whether your string's peak is where it should be, but a very noisy room makes any tuner less reliable.
- **Phone microphones.** Phone mics and their processing can weaken very low notes or add filtering. The spectrum shows whatever the browser delivers. The tuner already asks for raw audio, but some phones still process it.
- **Low notes look wider.** Low notes are spread over fewer FFT bins, so their peaks look broader than high notes. This is normal for this kind of display.
- **Slight delay.** A large FFT (16384 samples, about 0.34 s of sound at 48 kHz) plus smoothing means the curve reacts in a fraction of a second. The dial and the tuning result are not affected.
- It is not a strobe tuner and does not measure intonation or compare harmonics for piano-style tuning.

## Performance and battery

- The spectrum's animation loop only runs while the resonance view is selected **and** the microphone is on. It draws at most 30 frames per second and pauses when the tab is hidden.
- In dial view, the spectrum does no work and its analyser is disconnected.
- The dial view's drawing is unchanged. The needle animation loop now skips redrawing while the resonance view is showing.
- The extra analyser adds a small amount of CPU work only while the spectrum is visible.

## Risks

- Very old browsers without `AnalyserNode.getFloatFrequencyData` are not supported; all current Chrome, Safari, Edge and Firefox versions have it.
- If the browser refuses to connect the analyser, the panel simply shows the axis and target lines without a curve; tuning is unaffected.
- The screenshots use synthetic plucked tones in desktop Chrome with a fake microphone. Real guitars, ukuleles and phone mics will look a little different, so it is worth checking on your phone at https://adfreetuner.com/dev/.
