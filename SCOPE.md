# Update 10 – Chord Checker and Simpler Instrument Tuners

## Simpler instrument tuner pages

The guitar, ukulele, baritone ukulele and guitalele pages always show the simple dial. They no longer have the Dial / Resonance switch, and they don't load or run the resonance view, even if Resonance was saved previously. The Chromatic tuner still has both views and remembers its saved choice. Chord Checker and the tuning itself work as before.

# Chord Checker – Scope, How It Works & Honest Limits

## What it does (in plain English)

Chord Checker is the natural next step after tuning. A beginner picks the chord they are trying to play (for example, **C** on guitar or **F** on ukulele), sees the chord diagram with finger numbers and expected note names underneath each string, taps **Start**, and strums once.

Everything runs **on the device in the browser** — no audio is recorded or uploaded anywhere.

1. **Listening for a strum:** The page reuses the tuner's existing microphone engine via the read-only `getSpectrumTap()` hook and attaches a 16,384-point frequency analyser. When the microphone volume jumps (a strum), it waits 130 ms for the pick/nail attack noise to settle, then averages 6 frequency snapshots.
2. **Checking each string:** For every non-muted string in the chosen chord, it computes the exact equal-temperament frequency (at A4 = 440 Hz) and looks for a true spectral peak near that note, measured against the local background noise floor.
3. **Handling overtones:** Lower strings produce strong overtones (especially the 2nd harmonic, one octave up) that can land on an upper string's pitch. The analyser evaluates strings from lowest to highest and subtracts a conservative harmonic share from lower sounding strings before deciding whether an upper string is genuinely ringing.
4. **Wrong-chord check:** It also builds a 12-note pitch-class profile (chroma) and compares it against all 8 beginner chords for that instrument. If the strum strongly matches a different chord (e.g. strumming G while C is selected), it says **"Wrong chord? Sounds like G"**.
5. **Out-of-tune hint:** If the detected notes are consistently off pitch by more than 25 cents, it shows a gentle **"Your strings sound out of tune. Tune first →"** link straight back to the matching tuner page.

## Included chords

- **Guitar (standard E A D G B E):** C (`x32010`), G (`320003`), D (`xx0232`), A (`x02220`), E (`022100`), Am (`x02210`), Em (`022000`), Dm (`xx0231`).
- **Ukulele (standard re-entrant high-G G C E A):** C (`0003`), G (`0232`), Am (`2000`), F (`2010`), D (`2220`), A (`2100`), Em (`0432`), Dm (`2210`).

The last chord picked is remembered per instrument in `localStorage`.

## Synthetic accuracy & honest limitations

In unit tests using Karplus-Strong plucked-string synthesis (48 kHz, 16384-point FFT):
- **Full clean chords:** 16 / 16 (100%)
- **Single-string missing (all non-unison strings across all 16 chords):** 59 / 59 (100%)
- **Out-of-tune detection (+35 cents):** 16 / 16 (100%)
- **Wrong-chord detection:** 15 / 16 (93.8%; the one near-miss was playing Am when targeting A, where 4 of 5 strings are identical)

In headless Chrome with a real fake-microphone WAV stream:
- Guitar C clean, Guitar C missing 2nd string, Guitar C wrong chord (played G), and Guitar D detuned (+38 cents) all produced the exact expected verdicts and tips.
- In one later browser check, a full guitar C strum showed "Try again" with no notes heard; retesting the same strum gave "Clean C ✓".
- Ukulele C clean in Chrome's looping WAV capture occasionally flagged the high 1st string (C5, 523 Hz) as missing because synthetic high strings decay quickly during the post-attack settle window. Real nylon ukulele strings sustain longer, though strumming firmly helps.

### Real-world limits to keep in mind
- **One strum at a time, quiet room:** Background noise, TV, or playing a fast strumming pattern will confuse the microphone.
- **Unison strings on re-entrant ukulele:** On high-G ukulele, chords like G (`G4` on strings 4 and 2) and Am/F/D/A/Dm (`A4` on strings 4 and 1) have two strings playing the exact same pitch. A single microphone cannot tell if only one of those two unison strings is muted while the other rings clearly.
- **Octave overtones:** Even with harmonic subtraction, a very bright pluck on a lower string (such as C3 on guitar string 5) can occasionally make a muted octave string (C4 on string 2) look present.
- **Phone microphone bass roll-off:** Some phone mics weaken low guitar strings (6th string E2 / G2). Low-frequency 2nd-harmonic assist helps when the fundamental is weak, but holding the phone closer to the guitar body works best.
- **It's a practice guide, not a music teacher:** The UI includes a short note ("Works best in a quiet room, one strum at a time") so expectations stay clear.

## Ideas for later

- Add **Baritone Ukulele** (`/baritoneukulele/chords/`) and **Guitalele** (`/guitalele/chords/`) chord pages using the same `src/chords/` engine.
- Add a **"More chords"** toggle for beginner-next chords (e.g. F barre / easy F, B7, G7, C7, D7, E7, A7).
- Optional **strum-to-play reference audio** (synthesised arpeggio of how the chord should sound) so beginners can hear the target chord before trying it.
- **Left-handed diagram toggle** (mirroring the SVG chord diagram horizontally).
