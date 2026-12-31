import type { ChordInstrument, ChordTypeId } from "./catalog";

/**
 * Extra voicings added in update 12 (more positions up the neck, plus the new
 * chord types 5, 6, m6, 9, add9, dim, dim7, aug, 7sus4 and m7b5).
 *
 * Each line: instrument|root pitch class|type|frets (low string to high string,
 * "." separated, x = muted)|shape label.
 *
 * How they were chosen: every playable fingering was enumerated (fretted notes
 * within a 4-fret span, or 5 at fret 7 and above; open strings only when every
 * fretted note is within fret 4; no muted string between sounding strings; at
 * most 4 fretting fingers) and kept only if its sounding pitch classes are
 * exactly the chord tones. The exceptions are 9 chords on ukulele and baritone,
 * where the 5th may be omitted, and power chords (5), which use 2 or 3 strings.
 * Candidates were ranked towards full voicings, root in the bass, small spans,
 * lower frets and the bass strings, and one voicing per shape family (E, A, D,
 * C, G shapes and so on) was preferred, so each chord ends up with several
 * positions. tests/chord-library.test.ts re-checks every rule.
 */
const DATA = `
guitar|0|5|x.3.5.5.x.x|A-shape · 3fr
guitar|0|5|8.10.10.x.x.x|E-shape · 8fr
guitar|0|5|x.x.x.5.8.8|Alt · 5fr
guitar|0|5|x.10.10.x.x.x|D-shape · 10fr
guitar|0|5|x.x.x.5.1.3|Alt 2 · 5fr
guitar|0|6|8.7.5.5.5.5|G-shape · 8fr
guitar|0|6|0.0.2.0.1.0|Open
guitar|0|6|3.3.7.5.5.3|A-shape · 3fr
guitar|0|6|8.12.10.9.8.8|E-shape · 8fr
guitar|0|6|12.10.10.12.10.12|D-shape · 10fr
guitar|0|7|0.1.2.0.1.0|Open
guitar|0|7|8.7.5.5.5.6|G-shape · 8fr
guitar|0|7|3.3.2.3.x.x|C-shape · 3fr
guitar|0|9|0.1.0.0.1.0|Open
guitar|0|9|8.5.5.5.5.6|G-shape · 8fr
guitar|0|9|8.10.8.9.8.10|E-shape · 8fr
guitar|0|9|0.3.0.3.3.3|Open alt
guitar|0|9|10.10.10.12.11.12|D-shape · 10fr
guitar|0|major|8.7.5.5.5.8|G-shape · 8fr
guitar|0|major|x.7.5.5.5.8|Alt · 5fr
guitar|0|m|11.10.10.8.8.8|D-shape · 10fr
guitar|0|m|x.3.1.0.1.3|Open
guitar|0|m|8.6.5.5.8.x|G-shape · 8fr
guitar|0|m7|3.1.1.3.1.3|Alt · 1fr
guitar|0|m7|x.3.1.3.1.3|C-shape · 3fr
guitar|0|m7|6.6.10.8.8.6|D-shape · 10fr
guitar|0|maj7|0.2.2.0.1.0|Open alt
guitar|0|maj7|8.7.5.5.5.7|G-shape · 8fr
guitar|0|sus2|8.5.5.5.8.8|G-shape · 8fr
guitar|0|sus2|3.5.5.5.3.3|Alt · 5fr
guitar|0|sus2|8.10.12.12.8.8|E-shape · 8fr
guitar|0|sus4|8.8.5.5.6.x|G-shape · 8fr
guitar|0|sus4|x.8.10.10.8.8|D-shape · 10fr
guitar|0|m6|8.10.10.8.10.8|E-shape · 8fr
guitar|0|m6|8.6.5.5.8.5|G-shape · 8fr
guitar|0|m6|3.0.1.0.1.3|Open
guitar|0|m6|3.3.7.5.4.3|A-shape · 3fr
guitar|0|m6|x.3.1.2.1.3|C-shape · 3fr
guitar|0|add9|0.3.0.0.3.0|Open
guitar|0|add9|8.5.5.5.5.8|G-shape · 8fr
guitar|0|add9|3.3.5.7.5.3|A-shape · 3fr
guitar|0|add9|3.7.5.5.3.3|Alt · 5fr
guitar|0|add9|8.10.12.9.8.8|E-shape · 8fr
guitar|0|dim|8.6.4.5.4.x|G-shape · 8fr
guitar|0|dim|x.3.1.5.1.2|C-shape · 3fr
guitar|0|dim|8.9.10.8.x.x|E-shape · 8fr
guitar|0|dim|x.3.4.5.4.x|A-shape · 3fr
guitar|0|dim|x.6.4.5.4.8|Alt · 5fr
guitar|0|dim7|8.9.10.8.10.8|E-shape · 8fr
guitar|0|dim7|2.0.1.2.1.2|Open
guitar|0|dim7|2.3.4.2.4.2|C-shape · 3fr
guitar|0|dim7|8.9.7.8.7.x|G-shape · 8fr
guitar|0|dim7|x.9.10.8.10.8|D-shape · 10fr
guitar|0|aug|0.3.2.1.1.0|Open
guitar|0|aug|8.7.6.5.5.x|G-shape · 8fr
guitar|0|aug|x.7.6.5.5.8|Alt · 5fr
guitar|0|aug|8.11.10.9.x.x|E-shape · 8fr
guitar|0|aug|x.3.6.5.5.x|A-shape · 3fr
guitar|0|7sus4|8.8.8.10.8.8|E-shape · 8fr
guitar|0|7sus4|1.1.3.3.1.3|Alt · 1fr
guitar|0|7sus4|3.3.3.3.6.3|A-shape · 3fr
guitar|0|7sus4|1.3.5.3.1.1|C-shape · 3fr
guitar|0|7sus4|6.10.10.10.6.6|D-shape · 10fr
guitar|0|m7b5|8.9.8.8.11.8|E-shape · 8fr
guitar|0|m7b5|2.1.1.3.1.2|Alt · 1fr
guitar|0|m7b5|x.3.1.3.1.2|C-shape · 3fr
guitar|0|m7b5|6.6.10.8.7.6|D-shape · 10fr
guitar|0|m7b5|x.3.4.3.4.6|A-shape · 3fr
guitar|1|5|x.4.6.6.x.x|A-shape · 4fr
guitar|1|5|9.11.11.x.x.x|E-shape · 9fr
guitar|1|5|x.x.x.6.9.9|Alt · 6fr
guitar|1|5|x.11.11.x.x.x|D-shape · 11fr
guitar|1|5|x.x.x.6.2.4|Alt 2 · 6fr
guitar|1|6|9.8.6.6.6.6|G-shape · 9fr
guitar|1|6|1.1.3.1.2.1|Alt · 2fr
guitar|1|6|4.4.8.6.6.4|A-shape · 4fr
guitar|1|6|x.4.3.3.6.4|C-shape · 4fr
guitar|1|6|9.13.11.10.9.9|E-shape · 9fr
guitar|1|7|9.8.6.6.6.7|G-shape · 9fr
guitar|1|7|1.2.3.1.2.1|Alt · 2fr
guitar|1|7|1.4.3.1.0.4|Open
guitar|1|9|9.6.6.6.6.7|G-shape · 9fr
guitar|1|9|1.2.1.1.2.1|Alt · 2fr
guitar|1|9|9.11.9.10.9.11|E-shape · 9fr
guitar|1|9|1.4.1.1.0.4|Open
guitar|1|9|11.11.11.13.12.13|D-shape · 11fr
guitar|1|major|9.8.6.6.6.9|G-shape · 9fr
guitar|1|major|1.4.3.1.2.1|C-shape · 4fr
guitar|1|major|x.8.6.6.6.9|Alt · 6fr
guitar|1|m|0.4.2.1.2.0|Open
guitar|1|m|9.7.6.6.9.x|G-shape · 9fr
guitar|1|m|12.11.11.9.9.9|D-shape · 11fr
guitar|1|m7|0.2.2.1.2.0|Open
guitar|1|m7|0.4.2.1.0.0|Open alt
guitar|1|m7|7.7.11.9.9.7|D-shape · 11fr
guitar|1|maj7|9.8.6.6.6.8|G-shape · 9fr
guitar|1|maj7|1.3.3.1.2.1|Alt · 2fr
guitar|1|maj7|1.4.3.1.1.1|C-shape · 4fr
guitar|1|sus2|9.6.6.6.9.9|G-shape · 9fr
guitar|1|sus2|4.6.6.6.4.4|Alt · 6fr
guitar|1|sus2|x.4.1.1.2.4|C-shape · 4fr
guitar|1|sus2|9.11.13.13.9.9|E-shape · 9fr
guitar|1|sus4|2.4.6.6.2.2|C-shape · 4fr
guitar|1|sus4|9.9.6.6.7.x|G-shape · 9fr
guitar|1|sus4|x.9.11.11.9.9|D-shape · 11fr
guitar|1|m6|0.1.2.1.2.0|Open
guitar|1|m6|9.11.11.9.11.9|E-shape · 9fr
guitar|1|m6|9.7.6.6.9.6|G-shape · 9fr
guitar|1|m6|0.4.2.3.2.4|Open alt
guitar|1|m6|4.4.8.6.5.4|A-shape · 4fr
guitar|1|add9|9.6.6.6.6.9|G-shape · 9fr
guitar|1|add9|1.4.1.1.2.1|C-shape · 4fr
guitar|1|add9|4.4.6.8.6.4|A-shape · 4fr
guitar|1|add9|4.8.6.6.4.4|Alt · 6fr
guitar|1|add9|9.11.13.10.9.9|E-shape · 9fr
guitar|1|dim|0.4.2.0.2.0|Open
guitar|1|dim|9.7.5.6.5.x|G-shape · 9fr
guitar|1|dim|9.10.11.9.x.x|E-shape · 9fr
guitar|1|dim|x.4.5.6.5.x|A-shape · 4fr
guitar|1|dim|x.x.2.0.2.0|Open alt
guitar|1|dim7|0.1.2.0.2.0|Open
guitar|1|dim7|9.10.11.9.11.9|E-shape · 9fr
guitar|1|dim7|0.4.2.3.2.3|Open alt
guitar|1|dim7|9.10.8.9.8.x|G-shape · 9fr
guitar|1|dim7|x.10.11.9.11.9|D-shape · 11fr
guitar|1|aug|9.8.7.6.6.x|G-shape · 9fr
guitar|1|aug|x.4.3.2.2.5|C-shape · 4fr
guitar|1|aug|1.0.3.2.2.x|Open
guitar|1|aug|x.4.7.6.6.x|A-shape · 4fr
guitar|1|aug|x.x.11.10.10.9|D-shape · 11fr
guitar|1|7sus4|9.9.9.11.9.9|E-shape · 9fr
guitar|1|7sus4|2.2.4.4.2.4|Alt · 2fr
guitar|1|7sus4|4.4.4.4.7.4|A-shape · 4fr
guitar|1|7sus4|x.4.4.4.0.4|Open
guitar|1|7sus4|7.11.11.11.7.7|D-shape · 11fr
guitar|1|m7b5|0.2.2.0.2.0|Open
guitar|1|m7b5|0.4.2.0.0.0|Open alt
guitar|1|m7b5|9.10.9.9.12.9|E-shape · 9fr
guitar|1|m7b5|7.7.11.9.8.7|D-shape · 11fr
guitar|1|m7b5|x.4.5.4.5.7|A-shape · 4fr
guitar|2|5|x.x.0.2.3.x|Open
guitar|2|5|x.5.7.7.x.x|A-shape · 5fr
guitar|2|5|x.x.x.7.10.10|Alt · 7fr
guitar|2|5|10.12.12.x.x.x|E-shape · 10fr
guitar|2|5|10.12.7.x.x.x|G-shape · 10fr
guitar|2|6|2.0.0.2.0.2|Open
guitar|2|6|10.9.7.7.7.7|G-shape · 10fr
guitar|2|6|2.2.4.2.3.2|Alt · 3fr
guitar|2|6|5.5.9.7.7.5|A-shape · 5fr
guitar|2|6|x.5.4.4.7.5|C-shape · 5fr
guitar|2|7|10.9.7.7.7.8|G-shape · 10fr
guitar|2|7|2.3.4.2.3.2|Alt · 3fr
guitar|2|9|10.7.7.7.7.8|G-shape · 10fr
guitar|2|9|0.0.0.2.1.2|Open
guitar|2|9|0.3.2.2.3.2|Open alt
guitar|2|9|10.12.10.11.10.12|E-shape · 10fr
guitar|2|9|2.0.0.2.1.0|Open alt 2
guitar|2|major|10.9.7.7.7.10|G-shape · 10fr
guitar|2|major|2.5.4.2.3.2|C-shape · 5fr
guitar|2|m|10.8.7.7.10.x|G-shape · 10fr
guitar|2|m|1.0.3.2.3.x|Open alt
guitar|2|m7|5.3.3.5.3.5|Alt · 3fr
guitar|2|m7|1.5.3.2.1.1|C-shape · 5fr
guitar|2|maj7|10.9.7.7.7.9|G-shape · 10fr
guitar|2|maj7|2.4.4.2.3.2|Alt · 3fr
guitar|2|sus2|0.0.2.2.3.0|Open alt
guitar|2|sus2|10.7.7.7.10.10|G-shape · 10fr
guitar|2|sus2|x.5.2.2.3.5|C-shape · 5fr
guitar|2|sus4|3.5.7.7.3.3|C-shape · 5fr
guitar|2|sus4|10.10.7.7.8.x|G-shape · 10fr
guitar|2|m6|1.0.0.2.0.1|Open
guitar|2|m6|10.8.7.7.10.7|G-shape · 10fr
guitar|2|m6|10.12.12.10.12.10|E-shape · 10fr
guitar|2|m6|7.8.7.7.10.7|Alt · 7fr
guitar|2|m6|5.5.9.7.6.5|A-shape · 5fr
guitar|2|add9|10.7.7.7.7.10|G-shape · 10fr
guitar|2|add9|0.0.0.2.3.2|Open
guitar|2|add9|0.0.2.2.3.2|Open alt
guitar|2|add9|2.5.2.2.3.2|C-shape · 5fr
guitar|2|add9|5.5.7.9.7.5|A-shape · 5fr
guitar|2|dim|1.5.3.1.3.1|C-shape · 5fr
guitar|2|dim|10.8.6.7.6.x|G-shape · 10fr
guitar|2|dim|x.x.0.1.3.1|Open
guitar|2|dim|x.5.6.7.6.x|A-shape · 5fr
guitar|2|dim|x.8.6.7.6.10|Alt · 7fr
guitar|2|dim7|1.2.0.1.0.1|Open
guitar|2|dim7|1.2.3.1.3.1|Alt · 3fr
guitar|2|dim7|4.5.6.4.6.4|C-shape · 5fr
guitar|2|dim7|10.11.12.10.12.10|E-shape · 10fr
guitar|2|dim7|10.11.9.10.9.x|G-shape · 10fr
guitar|2|aug|10.9.8.7.7.x|G-shape · 10fr
guitar|2|aug|x.5.4.3.3.6|C-shape · 5fr
guitar|2|aug|2.1.0.3.3.x|Open
guitar|2|aug|x.9.8.7.7.10|Alt · 7fr
guitar|2|aug|x.5.8.7.7.x|A-shape · 5fr
guitar|2|7sus4|3.0.0.0.1.3|Open
guitar|2|7sus4|10.10.10.12.10.10|E-shape · 10fr
guitar|2|7sus4|3.3.5.5.3.5|Alt · 3fr
guitar|2|7sus4|5.5.5.5.8.5|A-shape · 5fr
guitar|2|7sus4|3.5.7.5.3.3|C-shape · 5fr
guitar|2|m7b5|1.3.3.1.3.1|Alt · 3fr
guitar|2|m7b5|4.3.0.1.1.1|Open
guitar|2|m7b5|1.5.3.1.1.1|C-shape · 5fr
guitar|2|m7b5|10.11.10.10.13.10|E-shape · 10fr
guitar|2|m7b5|x.5.6.5.6.8|A-shape · 5fr
guitar|3|5|x.6.8.8.x.x|A-shape · 6fr
guitar|3|5|x.x.1.3.4.x|D-shape · 1fr
guitar|3|5|x.x.x.8.11.11|Alt · 8fr
guitar|3|5|11.13.13.x.x.x|E-shape · 11fr
guitar|3|5|11.13.8.x.x.x|G-shape · 11fr
guitar|3|6|11.10.8.8.8.8|G-shape · 11fr
guitar|3|6|3.3.5.3.4.3|Alt · 4fr
guitar|3|6|3.1.1.3.1.3|D-shape · 1fr
guitar|3|6|6.6.10.8.8.6|A-shape · 6fr
guitar|3|6|x.6.5.5.8.6|C-shape · 6fr
guitar|3|7|11.10.8.8.8.9|G-shape · 11fr
guitar|3|7|3.1.1.0.2.3|Open
guitar|3|7|3.4.5.3.4.3|Alt · 4fr
guitar|3|9|11.8.8.8.8.9|G-shape · 11fr
guitar|3|9|3.4.3.3.4.3|Alt · 4fr
guitar|3|9|1.1.1.0.2.3|Open
guitar|3|9|11.13.11.12.11.13|E-shape · 11fr
guitar|3|9|9.8.8.8.8.9|Alt · 8fr
guitar|3|major|11.10.8.8.8.11|G-shape · 11fr
guitar|3|major|3.1.1.0.4.3|Open
guitar|3|major|3.6.5.3.4.3|C-shape · 6fr
guitar|3|m|11.9.8.8.11.x|G-shape · 11fr
guitar|3|m|x.6.4.8.4.6|C-shape · 6fr
guitar|3|m|2.1.1.3.4.x|D-shape · 1fr
guitar|3|m7|6.4.4.6.4.6|Alt · 4fr
guitar|3|m7|2.6.4.3.2.2|C-shape · 6fr
guitar|3|m7|2.1.1.3.2.x|D-shape · 1fr
guitar|3|maj7|11.10.8.8.8.10|G-shape · 11fr
guitar|3|maj7|3.1.1.0.3.3|Open
guitar|3|maj7|3.5.5.3.4.3|Alt · 4fr
guitar|3|sus2|11.8.8.8.11.11|G-shape · 11fr
guitar|3|sus2|1.1.1.3.4.1|D-shape · 1fr
guitar|3|sus2|6.8.8.8.6.6|Alt · 8fr
guitar|3|sus2|x.6.3.3.4.6|C-shape · 6fr
guitar|3|sus4|4.1.1.1.4.4|D-shape · 1fr
guitar|3|sus4|4.6.8.8.4.4|C-shape · 6fr
guitar|3|sus4|11.11.8.8.9.x|G-shape · 11fr
guitar|3|m6|11.9.8.8.11.8|G-shape · 11fr
guitar|3|m6|2.1.1.3.1.2|D-shape · 1fr
guitar|3|m6|8.9.8.8.11.8|Alt · 8fr
guitar|3|m6|6.6.10.8.7.6|A-shape · 6fr
guitar|3|m6|x.6.4.5.4.6|C-shape · 6fr
guitar|3|add9|11.8.8.8.8.11|G-shape · 11fr
guitar|3|add9|1.1.1.0.4.3|Open
guitar|3|add9|3.6.3.3.4.3|C-shape · 6fr
guitar|3|add9|1.1.3.0.4.3|Open alt
guitar|3|add9|6.6.8.10.8.6|A-shape · 6fr
guitar|3|dim|2.6.4.2.4.2|C-shape · 6fr
guitar|3|dim|11.9.7.8.7.x|G-shape · 11fr
guitar|3|dim|x.0.4.2.4.2|Open
guitar|3|dim|2.0.1.2.4.x|Open alt
guitar|3|dim|x.6.7.8.7.x|A-shape · 6fr
guitar|3|dim7|2.0.1.2.1.2|Open
guitar|3|dim7|2.3.4.2.4.2|Alt · 4fr
guitar|3|dim7|5.6.7.5.7.5|C-shape · 6fr
guitar|3|dim7|11.12.13.11.13.11|E-shape · 11fr
guitar|3|dim7|11.12.10.11.10.x|G-shape · 11fr
guitar|3|aug|3.2.1.0.0.3|Open
guitar|3|aug|11.10.9.8.8.x|G-shape · 11fr
guitar|3|aug|x.6.5.4.4.7|C-shape · 6fr
guitar|3|aug|x.10.9.8.8.11|Alt · 8fr
guitar|3|aug|x.6.9.8.8.x|A-shape · 6fr
guitar|3|7sus4|4.4.6.6.4.6|Alt · 4fr
guitar|3|7sus4|6.6.6.6.9.6|A-shape · 6fr
guitar|3|7sus4|4.1.1.1.2.4|D-shape · 1fr
guitar|3|7sus4|11.11.11.13.11.11|E-shape · 11fr
guitar|3|7sus4|4.6.8.6.4.4|C-shape · 6fr
guitar|3|m7b5|2.4.4.2.4.2|Alt · 4fr
guitar|3|m7b5|2.6.4.2.2.2|C-shape · 6fr
guitar|3|m7b5|2.0.1.2.2.x|Open
guitar|3|m7b5|x.6.7.6.7.9|A-shape · 6fr
guitar|3|m7b5|11.12.11.11.x.x|E-shape · 11fr
guitar|4|5|0.2.2.x.x.x|Open
guitar|4|5|x.x.2.4.0.x|Open alt
guitar|4|5|x.7.9.9.x.x|A-shape · 7fr
guitar|4|5|x.x.x.4.0.0|Open alt 2
guitar|4|5|12.7.9.x.x.x|G-shape · 12fr
guitar|4|6|0.2.2.1.2.0|Open
guitar|4|6|4.2.2.4.2.0|Open alt
guitar|4|6|4.4.6.4.5.4|Alt · 5fr
guitar|4|6|12.11.9.9.9.9|G-shape · 12fr
guitar|4|6|7.7.11.9.9.7|A-shape · 7fr
guitar|4|7|4.2.0.4.0.0|Open alt
guitar|4|7|4.2.2.4.3.0|Open alt 2
guitar|4|7|12.11.9.9.9.10|G-shape · 12fr
guitar|4|9|0.2.0.1.0.2|Open
guitar|4|9|2.2.0.1.0.0|Open alt
guitar|4|9|2.2.2.4.3.4|D-shape · 2fr
guitar|4|9|12.9.9.9.9.10|G-shape · 12fr
guitar|4|9|7.7.12.11.9.7|A-shape · 7fr
guitar|4|major|4.2.2.4.0.0|Open alt
guitar|4|major|4.7.6.4.5.4|C-shape · 7fr
guitar|4|major|12.11.9.9.9.12|G-shape · 12fr
guitar|4|m|3.2.2.0.0.0|Open alt
guitar|4|m|x.7.5.9.5.7|C-shape · 7fr
guitar|4|m|12.10.9.9.12.x|G-shape · 12fr
guitar|4|m7|3.2.0.0.0.0|Open alt
guitar|4|m7|3.2.2.0.3.0|Open alt 2
guitar|4|m7|3.7.5.4.3.3|C-shape · 7fr
guitar|4|maj7|4.2.1.1.0.0|Open alt
guitar|4|maj7|4.2.2.4.4.0|Open alt 2
guitar|4|maj7|4.7.6.4.4.4|C-shape · 7fr
guitar|4|sus2|0.2.4.4.0.0|Open
guitar|4|sus2|2.2.2.4.0.0|Open alt
guitar|4|sus2|2.2.4.4.0.0|Open alt 2
guitar|4|sus2|12.9.9.9.12.12|G-shape · 12fr
guitar|4|sus4|5.2.2.2.5.5|D-shape · 2fr
guitar|4|sus4|5.7.9.9.5.5|C-shape · 7fr
guitar|4|sus4|12.7.7.9.10.7|G-shape · 12fr
guitar|4|m6|0.2.2.0.2.0|Open
guitar|4|m6|3.2.2.0.2.0|Open alt
guitar|4|m6|12.10.9.9.12.9|G-shape · 12fr
guitar|4|m6|7.7.11.9.8.7|A-shape · 7fr
guitar|4|m6|x.7.5.6.5.7|C-shape · 7fr
guitar|4|add9|0.2.2.1.0.2|Open
guitar|4|add9|2.2.2.1.0.0|Open alt
guitar|4|add9|4.2.4.4.0.0|Open alt 2
guitar|4|add9|4.7.4.4.5.4|C-shape · 7fr
guitar|4|add9|12.9.9.9.9.12|G-shape · 12fr
guitar|4|dim|3.7.5.3.5.3|C-shape · 7fr
guitar|4|dim|0.1.2.0.x.x|Open
guitar|4|dim|12.10.8.9.8.x|G-shape · 12fr
guitar|4|dim|x.7.8.9.8.x|A-shape · 7fr
guitar|4|dim|3.1.2.0.x.x|Open alt
guitar|4|dim7|0.1.2.0.2.0|Open
guitar|4|dim7|3.1.2.0.2.0|Open alt
guitar|4|dim7|3.4.5.3.5.3|Alt · 5fr
guitar|4|dim7|6.7.8.6.8.6|C-shape · 7fr
guitar|4|dim7|12.13.11.12.11.x|G-shape · 12fr
guitar|4|aug|0.3.2.1.1.0|Open
guitar|4|aug|4.3.2.1.1.0|Open alt
guitar|4|aug|x.7.6.5.5.8|C-shape · 7fr
guitar|4|aug|12.11.10.9.9.x|G-shape · 12fr
guitar|4|aug|x.7.10.9.9.x|A-shape · 7fr
guitar|4|7sus4|0.0.0.2.0.0|Open
guitar|4|7sus4|5.5.7.7.5.7|Alt · 5fr
guitar|4|7sus4|7.7.7.7.10.7|A-shape · 7fr
guitar|4|7sus4|5.2.2.2.3.5|D-shape · 2fr
guitar|4|7sus4|12.7.7.7.10.7|G-shape · 12fr
guitar|4|m7b5|0.1.0.0.3.0|Open
guitar|4|m7b5|3.1.0.0.3.0|Open alt
guitar|4|m7b5|3.1.2.0.3.0|Open alt 2
guitar|4|m7b5|3.7.5.3.3.3|C-shape · 7fr
guitar|4|m7b5|x.7.8.7.8.10|A-shape · 7fr
guitar|5|5|1.3.3.x.x.x|E-shape · 1fr
guitar|5|5|x.8.10.10.x.x|A-shape · 8fr
guitar|5|5|x.x.3.5.6.x|D-shape · 3fr
guitar|5|5|x.x.x.10.6.8|Alt · 10fr
guitar|5|5|13.8.10.x.x.x|G-shape · 13fr
guitar|5|6|1.0.0.2.1.1|Open
guitar|5|6|1.5.3.2.1.1|E-shape · 1fr
guitar|5|6|5.5.7.5.6.5|Alt · 6fr
guitar|5|6|5.3.3.5.3.5|D-shape · 3fr
guitar|5|6|x.8.7.7.10.8|C-shape · 8fr
guitar|5|7|1.0.1.2.1.x|Open
guitar|5|7|5.6.7.5.6.5|Alt · 6fr
guitar|5|7|5.3.3.5.4.x|D-shape · 3fr
guitar|5|9|1.0.1.0.1.1|Open
guitar|5|9|1.3.1.2.1.3|E-shape · 1fr
guitar|5|9|5.6.5.5.6.5|Alt · 6fr
guitar|5|9|3.3.3.5.4.5|D-shape · 3fr
guitar|5|9|8.8.13.12.10.8|A-shape · 8fr
guitar|5|major|1.0.3.2.1.x|Open
guitar|5|major|5.8.7.5.6.5|C-shape · 8fr
guitar|5|major|x.0.3.2.1.1|Open alt
guitar|5|m|4.3.3.1.1.1|D-shape · 3fr
guitar|5|m|x.8.6.10.6.8|C-shape · 8fr
guitar|5|m|13.11.10.10.13.x|G-shape · 13fr
guitar|5|m7|4.3.1.1.1.1|Alt · 1fr
guitar|5|m7|4.8.6.5.4.4|C-shape · 8fr
guitar|5|m7|4.3.3.5.4.x|D-shape · 3fr
guitar|5|maj7|1.0.2.2.1.0|Open alt
guitar|5|maj7|0.0.2.2.1.1|Open alt 2
guitar|5|sus2|1.3.5.5.1.1|E-shape · 1fr
guitar|5|sus2|3.3.3.0.1.1|Open
guitar|5|sus2|8.10.10.10.8.8|Alt · 10fr
guitar|5|sus2|1.3.3.0.1.x|Open alt
guitar|5|sus4|6.3.3.3.6.6|D-shape · 3fr
guitar|5|sus4|6.8.10.10.6.6|C-shape · 8fr
guitar|5|sus4|13.8.8.10.11.8|G-shape · 13fr
guitar|5|m6|1.3.3.1.3.1|E-shape · 1fr
guitar|5|m6|4.3.0.1.1.1|Open
guitar|5|m6|4.3.3.5.3.4|D-shape · 3fr
guitar|5|m6|1.3.0.1.1.x|Open alt
guitar|5|m6|x.8.6.7.6.8|C-shape · 8fr
guitar|5|add9|1.0.3.0.1.1|Open
guitar|5|add9|3.0.3.0.1.1|Open alt
guitar|5|add9|1.3.5.2.1.1|E-shape · 1fr
guitar|5|add9|5.8.5.5.6.5|C-shape · 8fr
guitar|5|add9|3.3.7.5.6.3|Alt · 6fr
guitar|5|dim|1.2.3.1.0.4|Open
guitar|5|dim|4.8.6.4.6.4|C-shape · 8fr
guitar|5|dim|4.2.3.4.0.x|Open alt
guitar|5|dim|1.2.3.1.x.x|E-shape · 1fr
guitar|5|dim|x.8.9.10.9.x|A-shape · 8fr
guitar|5|dim7|1.2.0.1.0.1|Open
guitar|5|dim7|1.2.3.1.3.1|E-shape · 1fr
guitar|5|dim7|4.5.6.4.6.4|Alt · 6fr
guitar|5|dim7|7.8.9.7.9.7|C-shape · 8fr
guitar|5|dim7|4.5.3.4.3.x|D-shape · 3fr
guitar|5|aug|1.0.3.2.2.x|Open
guitar|5|aug|x.8.7.6.6.9|C-shape · 8fr
guitar|5|aug|x.0.3.2.2.1|Open alt
guitar|5|aug|1.4.3.2.x.x|E-shape · 1fr
guitar|5|aug|x.8.11.10.10.x|A-shape · 8fr
guitar|5|7sus4|1.1.1.3.1.1|E-shape · 1fr
guitar|5|7sus4|6.6.8.8.6.8|Alt · 6fr
guitar|5|7sus4|8.8.8.8.11.8|A-shape · 8fr
guitar|5|7sus4|6.3.3.3.4.6|D-shape · 3fr
guitar|5|7sus4|6.8.10.8.6.6|C-shape · 8fr
guitar|5|m7b5|1.2.1.1.0.4|Open
guitar|5|m7b5|1.2.1.1.4.1|E-shape · 1fr
guitar|5|m7b5|4.6.6.4.6.4|Alt · 6fr
guitar|5|m7b5|4.8.6.4.4.4|C-shape · 8fr
guitar|5|m7b5|x.8.9.8.9.11|A-shape · 8fr
guitar|6|5|2.4.4.x.x.x|E-shape · 2fr
guitar|6|5|x.9.11.11.x.x|A-shape · 9fr
guitar|6|5|x.x.4.6.7.x|D-shape · 4fr
guitar|6|5|x.x.x.11.7.9|Alt · 11fr
guitar|6|5|x.x.4.6.2.x|D-shape alt · 4fr
guitar|6|6|2.6.4.3.2.2|E-shape · 2fr
guitar|6|6|6.6.8.6.7.6|Alt · 7fr
guitar|6|6|6.4.4.6.4.6|D-shape · 4fr
guitar|6|6|2.1.1.3.2.x|G-shape · 2fr
guitar|6|6|x.9.8.8.11.9|C-shape · 9fr
guitar|6|7|2.4.2.3.2.0|Open
guitar|6|7|0.4.2.3.2.2|Open alt
guitar|6|7|0.4.4.3.2.0|Open alt 2
guitar|6|9|2.1.2.1.2.0|Open
guitar|6|9|2.4.2.3.2.4|E-shape · 2fr
guitar|6|9|6.7.6.6.7.6|Alt · 7fr
guitar|6|9|0.1.4.1.2.0|Open alt
guitar|6|9|2.1.4.1.2.0|Open alt 2
guitar|6|major|6.9.8.6.7.6|C-shape · 9fr
guitar|6|major|x.4.4.3.2.2|D-shape · 4fr
guitar|6|major|x.x.8.6.7.6|Alt · 7fr
guitar|6|m|5.4.4.2.2.2|D-shape · 4fr
guitar|6|m|2.0.4.2.2.x|Open
guitar|6|m|x.9.7.11.7.9|C-shape · 9fr
guitar|6|m7|2.0.2.2.2.0|Open
guitar|6|m7|0.0.2.2.2.2|Open alt
guitar|6|m7|0.0.4.2.2.0|Open alt 2
guitar|6|maj7|6.8.8.6.7.6|Alt · 7fr
guitar|6|maj7|6.9.8.6.6.6|C-shape · 9fr
guitar|6|maj7|1.1.4.3.2.1|D-shape · 4fr
guitar|6|sus2|2.4.6.6.2.2|E-shape · 2fr
guitar|6|sus2|4.4.4.6.7.4|D-shape · 4fr
guitar|6|sus2|9.11.11.11.9.9|Alt · 11fr
guitar|6|sus2|x.9.6.6.7.9|C-shape · 9fr
guitar|6|sus4|7.4.4.4.7.7|D-shape · 4fr
guitar|6|sus4|2.4.4.4.0.x|Open
guitar|6|sus4|7.9.11.11.7.7|C-shape · 9fr
guitar|6|m6|2.4.4.2.4.2|E-shape · 2fr
guitar|6|m6|5.4.4.6.4.5|D-shape · 4fr
guitar|6|m6|2.0.1.2.2.x|Open
guitar|6|m6|x.9.7.8.7.9|C-shape · 9fr
guitar|6|m6|x.0.1.2.2.2|Open alt
guitar|6|add9|2.4.6.3.2.2|E-shape · 2fr
guitar|6|add9|6.9.6.6.7.6|C-shape · 9fr
guitar|6|add9|4.4.4.6.7.6|D-shape · 4fr
guitar|6|add9|4.4.8.6.7.4|Alt · 7fr
guitar|6|add9|2.1.4.1.2.x|G-shape · 2fr
guitar|6|dim|2.0.4.2.1.x|Open
guitar|6|dim|5.9.7.5.7.5|C-shape · 9fr
guitar|6|dim|2.3.4.2.x.x|E-shape · 2fr
guitar|6|dim|x.0.4.2.1.2|Open alt
guitar|6|dim|x.9.10.11.10.x|A-shape · 9fr
guitar|6|dim7|2.0.1.2.1.2|Open
guitar|6|dim7|2.3.4.2.4.2|E-shape · 2fr
guitar|6|dim7|5.6.7.5.7.5|Alt · 7fr
guitar|6|dim7|8.9.10.8.10.8|C-shape · 9fr
guitar|6|dim7|5.6.4.5.4.x|D-shape · 4fr
guitar|6|aug|2.1.0.3.3.x|Open
guitar|6|aug|x.9.8.7.7.10|C-shape · 9fr
guitar|6|aug|x.1.0.3.3.2|Open alt
guitar|6|aug|6.5.4.3.3.x|D-shape · 4fr
guitar|6|aug|2.5.4.3.x.x|E-shape · 2fr
guitar|6|7sus4|2.2.2.4.2.0|Open
guitar|6|7sus4|2.2.2.4.2.2|E-shape · 2fr
guitar|6|7sus4|0.4.4.4.0.0|Open alt
guitar|6|7sus4|0.2.2.4.2.2|Open alt 2
guitar|6|7sus4|7.9.11.9.7.7|C-shape · 9fr
guitar|6|m7b5|2.0.2.2.1.0|Open
guitar|6|m7b5|2.3.2.2.5.2|E-shape · 2fr
guitar|6|m7b5|0.0.2.2.1.2|Open alt
guitar|6|m7b5|0.0.4.2.1.0|Open alt 2
guitar|6|m7b5|5.9.7.5.5.5|C-shape · 9fr
guitar|7|5|x.x.x.0.3.3|Open
guitar|7|5|3.5.5.x.x.x|E-shape · 3fr
guitar|7|5|x.x.5.7.8.x|D-shape · 5fr
guitar|7|5|x.10.12.12.x.x|A-shape · 10fr
guitar|7|5|x.10.12.7.x.x|C-shape · 10fr
guitar|7|6|3.2.0.0.0.0|Open
guitar|7|6|0.2.0.0.0.0|Open alt
guitar|7|6|3.7.5.4.3.3|E-shape · 3fr
guitar|7|6|7.5.5.7.5.7|D-shape · 5fr
guitar|7|6|x.10.9.9.12.10|C-shape · 10fr
guitar|7|7|1.2.0.0.0.1|Open alt
guitar|7|7|7.5.5.7.6.x|D-shape · 5fr
guitar|7|9|3.0.0.0.0.1|Open
guitar|7|9|1.0.0.0.0.1|Open alt
guitar|7|9|3.5.3.4.3.5|E-shape · 3fr
guitar|7|9|5.5.5.7.6.7|D-shape · 5fr
guitar|7|9|3.0.0.2.0.1|Open alt 2
guitar|7|major|7.10.9.7.8.7|C-shape · 10fr
guitar|7|major|x.2.0.0.0.3|Open alt
guitar|7|m|3.1.0.0.3.3|Open
guitar|7|m|6.5.5.3.3.3|D-shape · 5fr
guitar|7|m|x.1.0.0.3.3|Open alt
guitar|7|m7|3.1.0.0.3.1|Open
guitar|7|m7|1.1.0.0.3.3|Open alt
guitar|7|m7|1.1.5.3.3.1|D-shape · 5fr
guitar|7|maj7|2.2.0.0.0.2|Open alt
guitar|7|maj7|7.10.9.7.7.7|C-shape · 10fr
guitar|7|sus2|3.5.7.7.3.3|E-shape · 3fr
guitar|7|sus2|5.5.5.7.8.5|D-shape · 5fr
guitar|7|sus2|5.5.7.7.8.5|Alt · 8fr
guitar|7|sus4|8.5.5.5.8.8|D-shape · 5fr
guitar|7|sus4|x.3.0.0.3.3|Open alt
guitar|7|m6|3.1.0.0.3.0|Open
guitar|7|m6|3.5.5.3.5.3|E-shape · 3fr
guitar|7|m6|0.1.0.0.3.0|Open alt
guitar|7|m6|6.5.5.7.5.6|D-shape · 5fr
guitar|7|m6|x.10.8.9.8.10|C-shape · 10fr
guitar|7|add9|3.0.0.0.0.3|Open
guitar|7|add9|3.5.7.4.3.3|E-shape · 3fr
guitar|7|add9|7.10.7.7.8.7|C-shape · 10fr
guitar|7|add9|5.5.5.7.8.7|D-shape · 5fr
guitar|7|add9|x.0.0.0.0.3|Open alt
guitar|7|dim|6.10.8.6.8.6|C-shape · 10fr
guitar|7|dim|3.4.5.3.x.x|E-shape · 3fr
guitar|7|dim|x.x.5.3.2.3|D-shape · 5fr
guitar|7|dim|x.10.11.12.11.x|A-shape · 10fr
guitar|7|dim|x.x.8.6.8.6|Alt · 8fr
guitar|7|dim7|3.1.2.0.2.0|Open
guitar|7|dim7|3.4.5.3.5.3|E-shape · 3fr
guitar|7|dim7|0.1.2.0.2.0|Open alt
guitar|7|dim7|9.10.11.9.11.9|C-shape · 10fr
guitar|7|dim7|6.7.5.6.5.x|D-shape · 5fr
guitar|7|aug|3.2.1.0.0.3|Open
guitar|7|aug|x.10.9.8.8.11|C-shape · 10fr
guitar|7|aug|x.2.1.0.0.3|Open alt
guitar|7|aug|7.6.5.4.4.x|D-shape · 5fr
guitar|7|aug|3.6.5.4.x.x|E-shape · 3fr
guitar|7|7sus4|3.3.0.0.1.1|Open
guitar|7|7sus4|3.3.3.5.3.3|E-shape · 3fr
guitar|7|7sus4|1.3.0.0.1.1|Open alt
guitar|7|7sus4|8.5.5.5.6.8|D-shape · 5fr
guitar|7|7sus4|8.10.12.10.8.8|C-shape · 10fr
guitar|7|m7b5|3.4.3.3.6.3|E-shape · 3fr
guitar|7|m7b5|1.1.3.0.2.3|Open
guitar|7|m7b5|3.1.3.0.2.x|Open alt
guitar|7|m7b5|6.10.8.6.6.6|C-shape · 10fr
guitar|7|m7b5|1.1.5.3.2.1|D-shape · 5fr
guitar|8|5|4.6.6.x.x.x|E-shape · 4fr
guitar|8|5|x.x.x.1.4.4|Alt · 1fr
guitar|8|5|x.x.6.8.9.x|D-shape · 6fr
guitar|8|5|11.11.x.x.x.x|A-shape · 11fr
guitar|8|5|x.11.13.8.x.x|C-shape · 11fr
guitar|8|6|4.3.1.1.1.1|G-shape · 4fr
guitar|8|6|1.3.1.1.1.1|Alt · 1fr
guitar|8|6|4.8.6.5.4.4|E-shape · 4fr
guitar|8|6|8.6.6.8.6.8|D-shape · 6fr
guitar|8|6|11.11.10.10.x.x|C-shape · 11fr
guitar|8|7|4.3.1.1.1.2|G-shape · 4fr
guitar|8|7|2.3.1.1.1.2|Alt · 1fr
guitar|8|7|8.6.6.8.7.x|D-shape · 6fr
guitar|8|9|4.1.1.1.1.2|G-shape · 4fr
guitar|8|9|4.6.4.5.4.6|E-shape · 4fr
guitar|8|9|2.1.1.1.1.2|Alt · 1fr
guitar|8|9|6.6.6.8.7.8|D-shape · 6fr
guitar|8|9|4.1.1.3.1.2|G-shape alt · 4fr
guitar|8|major|4.3.1.1.1.4|G-shape · 4fr
guitar|8|major|8.11.10.8.9.8|C-shape · 11fr
guitar|8|major|x.3.1.1.1.4|Alt · 1fr
guitar|8|m|4.2.1.1.0.4|Open
guitar|8|m|7.6.6.4.4.4|D-shape · 6fr
guitar|8|m|x.2.1.1.0.4|Open alt
guitar|8|m7|4.2.1.1.0.2|Open
guitar|8|m7|2.2.1.1.0.2|Open alt
guitar|8|m7|2.2.6.4.4.2|D-shape · 6fr
guitar|8|maj7|4.3.1.1.1.3|G-shape · 4fr
guitar|8|maj7|3.3.1.1.1.3|Alt · 1fr
guitar|8|maj7|8.11.10.8.8.8|C-shape · 11fr
guitar|8|sus2|4.1.1.1.4.4|G-shape · 4fr
guitar|8|sus2|4.6.8.8.4.4|E-shape · 4fr
guitar|8|sus2|6.6.6.8.9.6|D-shape · 6fr
guitar|8|sus2|6.6.8.8.9.6|Alt · 9fr
guitar|8|sus4|9.6.6.6.9.9|D-shape · 6fr
guitar|8|sus4|4.4.1.1.2.x|G-shape · 4fr
guitar|8|sus4|x.4.1.1.2.4|Alt · 1fr
guitar|8|m6|4.6.6.4.6.4|E-shape · 4fr
guitar|8|m6|4.2.1.1.4.1|G-shape · 4fr
guitar|8|m6|1.2.1.1.0.4|Open
guitar|8|m6|7.6.6.8.6.7|D-shape · 6fr
guitar|8|m6|x.11.9.10.9.11|C-shape · 11fr
guitar|8|add9|4.1.1.1.1.4|G-shape · 4fr
guitar|8|add9|4.6.8.5.4.4|E-shape · 4fr
guitar|8|add9|8.11.8.8.9.8|C-shape · 11fr
guitar|8|add9|6.6.6.8.9.8|D-shape · 6fr
guitar|8|add9|6.6.10.8.9.6|Alt · 9fr
guitar|8|dim|4.2.0.4.0.4|Open
guitar|8|dim|7.11.9.7.9.7|C-shape · 11fr
guitar|8|dim|x.2.0.4.0.4|Open alt
guitar|8|dim|4.5.6.4.x.x|E-shape · 4fr
guitar|8|dim|x.x.6.4.3.4|D-shape · 6fr
guitar|8|dim7|4.5.6.4.6.4|E-shape · 4fr
guitar|8|dim7|4.2.0.1.0.1|Open
guitar|8|dim7|1.2.0.1.0.1|Open alt
guitar|8|dim7|x.11.9.10.9.10|C-shape · 11fr
guitar|8|dim7|7.8.6.7.6.x|D-shape · 6fr
guitar|8|aug|4.3.2.1.1.0|Open
guitar|8|aug|0.3.2.1.1.0|Open alt
guitar|8|aug|8.7.6.5.5.x|D-shape · 6fr
guitar|8|aug|x.11.10.9.9.x|C-shape · 11fr
guitar|8|aug|4.7.6.5.x.x|E-shape · 4fr
guitar|8|7sus4|4.4.4.6.4.4|E-shape · 4fr
guitar|8|7sus4|9.9.11.11.9.11|Alt · 9fr
guitar|8|7sus4|9.6.6.6.7.9|D-shape · 6fr
guitar|8|7sus4|11.11.11.11.x.x|A-shape · 11fr
guitar|8|7sus4|9.11.13.11.9.9|C-shape · 11fr
guitar|8|m7b5|4.2.0.4.0.2|Open
guitar|8|m7b5|4.5.4.4.7.4|E-shape · 4fr
guitar|8|m7b5|2.2.0.1.0.2|Open alt
guitar|8|m7b5|7.11.9.7.7.7|C-shape · 11fr
guitar|8|m7b5|2.2.6.4.3.2|D-shape · 6fr
guitar|9|5|x.0.2.2.x.x|Open
guitar|9|5|5.7.7.x.x.x|E-shape · 5fr
guitar|9|5|x.x.x.2.5.5|Alt · 2fr
guitar|9|5|x.x.7.9.10.x|D-shape · 7fr
guitar|9|5|x.12.7.9.x.x|C-shape · 12fr
guitar|9|6|0.0.2.2.2.2|Open
guitar|9|6|5.4.2.2.2.2|G-shape · 5fr
guitar|9|6|0.4.2.2.2.2|Open alt
guitar|9|6|5.9.7.6.5.5|E-shape · 5fr
guitar|9|6|9.7.7.9.7.9|D-shape · 7fr
guitar|9|7|5.4.2.2.2.3|G-shape · 5fr
guitar|9|7|0.4.2.2.2.3|Open alt
guitar|9|7|9.7.7.9.8.x|D-shape · 7fr
guitar|9|9|5.2.2.2.2.3|G-shape · 5fr
guitar|9|9|5.7.5.6.5.7|E-shape · 5fr
guitar|9|9|0.2.2.2.2.3|Open
guitar|9|9|0.0.2.4.2.3|Open alt
guitar|9|9|7.7.7.9.8.9|D-shape · 7fr
guitar|9|major|5.4.2.2.2.5|G-shape · 5fr
guitar|9|major|0.4.2.2.2.0|Open alt
guitar|9|major|9.12.11.9.10.9|C-shape · 12fr
guitar|9|m|0.3.2.2.1.0|Open alt
guitar|9|m|8.7.7.5.5.5|D-shape · 7fr
guitar|9|m|5.3.2.2.5.x|G-shape · 5fr
guitar|9|m7|8.7.5.5.5.5|Alt · 5fr
guitar|9|m7|3.3.7.5.5.3|D-shape · 7fr
guitar|9|m7|8.12.10.9.8.8|C-shape · 12fr
guitar|9|maj7|5.4.2.2.2.4|G-shape · 5fr
guitar|9|maj7|0.4.2.2.2.4|Open alt
guitar|9|maj7|4.4.7.6.5.4|D-shape · 7fr
guitar|9|sus2|0.2.2.2.0.0|Open alt
guitar|9|sus2|5.2.2.2.5.5|G-shape · 5fr
guitar|9|sus2|5.7.9.9.5.5|E-shape · 5fr
guitar|9|sus2|7.7.7.9.10.7|D-shape · 7fr
guitar|9|sus4|10.7.7.7.10.10|D-shape · 7fr
guitar|9|sus4|5.5.2.2.3.x|G-shape · 5fr
guitar|9|sus4|x.5.2.2.3.5|Alt · 2fr
guitar|9|m6|5.7.7.5.7.5|E-shape · 5fr
guitar|9|m6|5.3.2.2.5.2|G-shape · 5fr
guitar|9|m6|0.0.2.2.1.2|Open
guitar|9|m6|2.3.2.2.5.2|Alt · 2fr
guitar|9|m6|8.7.7.9.7.8|D-shape · 7fr
guitar|9|add9|0.2.2.2.2.0|Open
guitar|9|add9|5.2.2.2.2.5|G-shape · 5fr
guitar|9|add9|0.0.2.4.2.0|Open alt
guitar|9|add9|5.7.9.6.5.5|E-shape · 5fr
guitar|9|add9|7.7.7.9.10.9|D-shape · 7fr
guitar|9|dim|5.3.1.2.1.x|G-shape · 5fr
guitar|9|dim|x.0.1.2.1.x|Open
guitar|9|dim|5.6.7.5.x.x|E-shape · 5fr
guitar|9|dim|8.12.10.8.10.8|C-shape · 12fr
guitar|9|dim|x.3.1.2.1.5|Alt · 2fr
guitar|9|dim7|5.6.7.5.7.5|E-shape · 5fr
guitar|9|dim7|2.0.1.2.1.2|Open
guitar|9|dim7|2.3.4.2.4.2|Alt · 2fr
guitar|9|dim7|5.6.4.5.4.x|G-shape · 5fr
guitar|9|dim7|8.9.7.8.7.x|D-shape · 7fr
guitar|9|aug|x.0.3.2.2.1|Open
guitar|9|aug|5.4.3.2.2.x|G-shape · 5fr
guitar|9|aug|9.8.7.6.6.x|D-shape · 7fr
guitar|9|aug|x.4.3.2.2.5|Alt · 2fr
guitar|9|aug|5.8.7.6.x.x|E-shape · 5fr
guitar|9|7sus4|5.5.5.7.5.5|E-shape · 5fr
guitar|9|7sus4|0.0.0.0.3.0|Open
guitar|9|7sus4|10.7.7.7.8.10|D-shape · 7fr
guitar|9|7sus4|10.10.12.12.10.12|Alt · 10fr
guitar|9|7sus4|x.12.7.7.8.12|C-shape · 12fr
guitar|9|m7b5|5.6.5.5.8.5|E-shape · 5fr
guitar|9|m7b5|3.0.1.0.1.3|Open
guitar|9|m7b5|8.10.10.8.10.8|Alt · 10fr
guitar|9|m7b5|3.3.7.5.4.3|D-shape · 7fr
guitar|9|m7b5|8.12.10.8.8.8|C-shape · 12fr
guitar|10|5|x.1.3.3.x.x|A-shape · 1fr
guitar|10|5|6.8.8.x.x.x|E-shape · 6fr
guitar|10|5|x.x.x.3.6.6|Alt · 3fr
guitar|10|5|x.x.8.10.11.x|D-shape · 8fr
guitar|10|5|x.13.8.10.x.x|C-shape · 13fr
guitar|10|6|6.5.3.3.3.3|G-shape · 6fr
guitar|10|6|1.1.0.0.3.3|Open
guitar|10|6|3.5.3.3.3.3|Alt · 3fr
guitar|10|6|6.10.8.7.6.6|E-shape · 6fr
guitar|10|6|10.8.8.10.8.10|D-shape · 8fr
guitar|10|7|6.5.3.3.3.4|G-shape · 6fr
guitar|10|7|4.5.3.3.3.4|Alt · 3fr
guitar|10|7|1.1.0.3.3.4|Open
guitar|10|9|6.3.3.3.3.4|G-shape · 6fr
guitar|10|9|6.8.6.7.6.8|E-shape · 6fr
guitar|10|9|4.3.3.3.3.4|Alt · 3fr
guitar|10|9|x.1.0.1.1.1|Open
guitar|10|9|8.8.8.10.9.10|D-shape · 8fr
guitar|10|major|6.5.3.3.3.6|G-shape · 6fr
guitar|10|major|x.1.0.3.3.1|Open
guitar|10|major|x.5.3.3.3.6|Alt · 3fr
guitar|10|m|9.8.8.6.6.6|D-shape · 8fr
guitar|10|m|6.4.3.3.6.x|G-shape · 6fr
guitar|10|m|x.4.3.3.6.6|Alt · 3fr
guitar|10|m7|9.8.6.6.6.6|Alt · 6fr
guitar|10|m7|4.4.8.6.6.4|D-shape · 8fr
guitar|10|m7|9.13.11.10.9.9|C-shape · 13fr
guitar|10|maj7|6.5.3.3.3.5|G-shape · 6fr
guitar|10|maj7|1.0.0.3.3.1|Open
guitar|10|maj7|5.5.8.7.6.5|D-shape · 8fr
guitar|10|sus2|6.3.3.3.6.6|G-shape · 6fr
guitar|10|sus2|6.8.10.10.6.6|E-shape · 6fr
guitar|10|sus2|1.3.3.3.1.1|Alt · 3fr
guitar|10|sus2|8.8.8.10.11.8|D-shape · 8fr
guitar|10|sus4|11.8.8.8.11.11|D-shape · 8fr
guitar|10|sus4|6.6.3.3.4.x|G-shape · 6fr
guitar|10|sus4|x.6.3.3.4.6|Alt · 3fr
guitar|10|m6|6.8.8.6.8.6|E-shape · 6fr
guitar|10|m6|6.4.3.3.6.3|G-shape · 6fr
guitar|10|m6|1.1.3.0.2.3|Open
guitar|10|m6|3.4.3.3.6.3|Alt · 3fr
guitar|10|m6|9.8.8.10.8.9|D-shape · 8fr
guitar|10|add9|6.3.3.3.3.6|G-shape · 6fr
guitar|10|add9|6.8.10.7.6.6|E-shape · 6fr
guitar|10|add9|8.8.8.10.11.10|D-shape · 8fr
guitar|10|add9|1.1.3.5.3.1|A-shape · 1fr
guitar|10|add9|1.5.3.3.1.1|Alt · 3fr
guitar|10|dim|0.4.2.3.2.0|Open
guitar|10|dim|0.1.2.3.2.0|Open alt
guitar|10|dim|6.4.2.3.2.x|G-shape · 6fr
guitar|10|dim|6.7.8.6.x.x|E-shape · 6fr
guitar|10|dim|x.1.2.3.2.x|A-shape · 1fr
guitar|10|dim7|6.7.8.6.8.6|E-shape · 6fr
guitar|10|dim7|0.1.2.0.2.0|Open
guitar|10|dim7|0.4.2.3.2.3|Open alt
guitar|10|dim7|6.7.5.6.5.x|G-shape · 6fr
guitar|10|dim7|9.10.8.9.8.x|D-shape · 8fr
guitar|10|aug|x.1.0.3.3.2|Open
guitar|10|aug|6.5.4.3.3.x|G-shape · 6fr
guitar|10|aug|10.9.8.7.7.x|D-shape · 8fr
guitar|10|aug|x.5.4.3.3.6|Alt · 3fr
guitar|10|aug|6.9.8.7.x.x|E-shape · 6fr
guitar|10|7sus4|6.6.6.8.6.6|E-shape · 6fr
guitar|10|7sus4|1.1.1.1.4.1|A-shape · 1fr
guitar|10|7sus4|11.8.8.8.9.11|D-shape · 8fr
guitar|10|7sus4|x.6.6.8.6.6|Alt · 6fr
guitar|10|7sus4|x.13.8.8.9.13|C-shape · 13fr
guitar|10|m7b5|6.7.6.6.9.6|E-shape · 6fr
guitar|10|m7b5|0.1.2.1.2.0|Open
guitar|10|m7b5|0.4.2.3.2.4|Open alt
guitar|10|m7b5|4.4.8.6.5.4|D-shape · 8fr
guitar|10|m7b5|x.1.2.1.2.4|A-shape · 1fr
guitar|11|5|x.2.4.4.x.x|A-shape · 2fr
guitar|11|5|7.9.9.x.x.x|E-shape · 7fr
guitar|11|5|x.x.x.4.0.2|Open
guitar|11|5|x.x.9.11.7.x|D-shape · 9fr
guitar|11|5|x.x.4.4.0.x|Open alt
guitar|11|6|7.6.4.4.4.4|G-shape · 7fr
guitar|11|6|2.2.1.1.0.2|Open
guitar|11|6|4.6.4.4.4.4|Alt · 4fr
guitar|11|6|7.11.9.8.7.7|E-shape · 7fr
guitar|11|6|11.9.9.11.9.11|D-shape · 9fr
guitar|11|7|7.6.4.4.4.5|G-shape · 7fr
guitar|11|7|2.0.1.2.0.2|Open alt
guitar|11|9|7.4.4.4.4.5|G-shape · 7fr
guitar|11|9|7.9.7.8.7.9|E-shape · 7fr
guitar|11|9|5.4.4.4.4.5|Alt · 4fr
guitar|11|9|9.9.9.11.10.11|D-shape · 9fr
guitar|11|9|7.4.4.6.4.5|G-shape alt · 7fr
guitar|11|major|7.6.4.4.4.7|G-shape · 7fr
guitar|11|major|x.2.1.4.0.2|Open
guitar|11|major|x.6.4.4.4.7|Alt · 4fr
guitar|11|m|2.2.0.4.0.2|Open
guitar|11|m|10.9.9.7.7.7|D-shape · 9fr
guitar|11|m|7.5.4.4.7.x|G-shape · 7fr
guitar|11|m7|2.0.0.2.0.2|Open
guitar|11|m7|2.2.0.2.0.2|Open alt
guitar|11|m7|5.5.9.7.7.5|D-shape · 9fr
guitar|11|maj7|7.6.4.4.4.6|G-shape · 7fr
guitar|11|maj7|2.1.1.3.0.2|Open
guitar|11|maj7|6.6.9.8.7.6|D-shape · 9fr
guitar|11|sus2|7.4.4.4.7.7|G-shape · 7fr
guitar|11|sus2|7.9.11.11.7.7|E-shape · 7fr
guitar|11|sus2|2.4.4.4.2.2|Alt · 4fr
guitar|11|sus2|9.9.9.11.12.9|D-shape · 9fr
guitar|11|sus4|0.2.4.4.0.0|Open
guitar|11|sus4|7.7.4.4.5.x|G-shape · 7fr
guitar|11|sus4|12.9.9.9.12.12|D-shape · 9fr
guitar|11|m6|7.9.9.7.9.7|E-shape · 7fr
guitar|11|m6|7.5.4.4.7.4|G-shape · 7fr
guitar|11|m6|2.2.0.1.0.2|Open
guitar|11|m6|4.5.4.4.7.4|Alt · 4fr
guitar|11|m6|10.9.9.11.9.10|D-shape · 9fr
guitar|11|add9|7.4.4.4.4.7|G-shape · 7fr
guitar|11|add9|7.9.11.8.7.7|E-shape · 7fr
guitar|11|add9|2.2.4.6.4.2|A-shape · 2fr
guitar|11|add9|2.6.4.4.2.2|Alt · 4fr
guitar|11|add9|9.9.9.11.12.11|D-shape · 9fr
guitar|11|dim|1.2.0.4.0.1|Open
guitar|11|dim|7.8.9.7.12.7|E-shape · 7fr
guitar|11|dim|7.5.3.4.3.x|G-shape · 7fr
guitar|11|dim|x.2.3.4.3.x|A-shape · 2fr
guitar|11|dim|x.5.3.4.3.7|Alt · 4fr
guitar|11|dim7|7.8.9.7.9.7|E-shape · 7fr
guitar|11|dim7|1.2.0.1.0.1|Open
guitar|11|dim7|4.5.6.4.6.4|Alt · 4fr
guitar|11|dim7|7.8.6.7.6.x|G-shape · 7fr
guitar|11|dim7|10.11.9.10.9.x|D-shape · 9fr
guitar|11|aug|3.2.1.0.0.3|Open
guitar|11|aug|7.6.5.4.4.x|G-shape · 7fr
guitar|11|aug|11.10.9.8.8.x|D-shape · 9fr
guitar|11|aug|x.6.5.4.4.7|Alt · 4fr
guitar|11|aug|7.10.9.8.x.x|E-shape · 7fr
guitar|11|7sus4|7.7.7.9.7.7|E-shape · 7fr
guitar|11|7sus4|0.0.2.2.0.2|Open
guitar|11|7sus4|2.2.2.2.0.0|Open alt
guitar|11|7sus4|2.2.2.2.5.2|A-shape · 2fr
guitar|11|7sus4|5.9.9.9.5.5|D-shape · 9fr
guitar|11|m7b5|7.8.7.7.10.7|E-shape · 7fr
guitar|11|m7b5|1.0.0.2.0.1|Open
guitar|11|m7b5|1.2.0.2.0.1|Open alt
guitar|11|m7b5|5.5.9.7.6.5|D-shape · 9fr
guitar|11|m7b5|x.2.3.2.3.5|A-shape · 2fr
guitalele|0|5|x.x.x.0.3.3|Open
guitalele|0|5|3.5.5.x.x.x|E-shape · 3fr
guitalele|0|5|x.x.5.7.8.x|D-shape · 5fr
guitalele|0|5|x.10.12.12.x.x|A-shape · 10fr
guitalele|0|5|x.10.12.7.x.x|C-shape · 10fr
guitalele|0|6|3.2.0.0.0.0|Open
guitalele|0|6|0.2.0.0.0.0|Open alt
guitalele|0|6|3.7.5.4.3.3|E-shape · 3fr
guitalele|0|6|7.5.5.7.5.7|D-shape · 5fr
guitalele|0|6|x.10.9.9.12.10|C-shape · 10fr
guitalele|0|7|1.2.0.0.0.1|Open alt
guitalele|0|7|7.5.5.7.6.x|D-shape · 5fr
guitalele|0|9|3.0.0.0.0.1|Open
guitalele|0|9|1.0.0.0.0.1|Open alt
guitalele|0|9|3.5.3.4.3.5|E-shape · 3fr
guitalele|0|9|5.5.5.7.6.7|D-shape · 5fr
guitalele|0|9|3.0.0.2.0.1|Open alt 2
guitalele|0|major|7.10.9.7.8.7|C-shape · 10fr
guitalele|0|major|x.2.0.0.0.3|Open alt
guitalele|0|m|3.1.0.0.3.3|Open
guitalele|0|m|6.5.5.3.3.3|D-shape · 5fr
guitalele|0|m|x.1.0.0.3.3|Open alt
guitalele|0|m7|3.1.0.0.3.1|Open
guitalele|0|m7|1.1.0.0.3.3|Open alt
guitalele|0|m7|1.1.5.3.3.1|D-shape · 5fr
guitalele|0|maj7|2.2.0.0.0.2|Open alt
guitalele|0|maj7|7.10.9.7.7.7|C-shape · 10fr
guitalele|0|sus2|3.5.7.7.3.3|E-shape · 3fr
guitalele|0|sus2|5.5.5.7.8.5|D-shape · 5fr
guitalele|0|sus2|5.5.7.7.8.5|Alt · 8fr
guitalele|0|sus4|8.5.5.5.8.8|D-shape · 5fr
guitalele|0|sus4|x.3.0.0.3.3|Open alt
guitalele|0|m6|3.1.0.0.3.0|Open
guitalele|0|m6|3.5.5.3.5.3|E-shape · 3fr
guitalele|0|m6|0.1.0.0.3.0|Open alt
guitalele|0|m6|6.5.5.7.5.6|D-shape · 5fr
guitalele|0|m6|x.10.8.9.8.10|C-shape · 10fr
guitalele|0|add9|3.0.0.0.0.3|Open
guitalele|0|add9|3.5.7.4.3.3|E-shape · 3fr
guitalele|0|add9|7.10.7.7.8.7|C-shape · 10fr
guitalele|0|add9|5.5.5.7.8.7|D-shape · 5fr
guitalele|0|add9|x.0.0.0.0.3|Open alt
guitalele|0|dim|6.10.8.6.8.6|C-shape · 10fr
guitalele|0|dim|3.4.5.3.x.x|E-shape · 3fr
guitalele|0|dim|x.x.5.3.2.3|D-shape · 5fr
guitalele|0|dim|x.10.11.12.11.x|A-shape · 10fr
guitalele|0|dim|x.x.8.6.8.6|Alt · 8fr
guitalele|0|dim7|3.1.2.0.2.0|Open
guitalele|0|dim7|3.4.5.3.5.3|E-shape · 3fr
guitalele|0|dim7|0.1.2.0.2.0|Open alt
guitalele|0|dim7|9.10.11.9.11.9|C-shape · 10fr
guitalele|0|dim7|6.7.5.6.5.x|D-shape · 5fr
guitalele|0|aug|3.2.1.0.0.3|Open
guitalele|0|aug|x.10.9.8.8.11|C-shape · 10fr
guitalele|0|aug|x.2.1.0.0.3|Open alt
guitalele|0|aug|7.6.5.4.4.x|D-shape · 5fr
guitalele|0|aug|3.6.5.4.x.x|E-shape · 3fr
guitalele|0|7sus4|3.3.0.0.1.1|Open
guitalele|0|7sus4|3.3.3.5.3.3|E-shape · 3fr
guitalele|0|7sus4|1.3.0.0.1.1|Open alt
guitalele|0|7sus4|8.5.5.5.6.8|D-shape · 5fr
guitalele|0|7sus4|8.10.12.10.8.8|C-shape · 10fr
guitalele|0|m7b5|3.4.3.3.6.3|E-shape · 3fr
guitalele|0|m7b5|1.1.3.0.2.3|Open
guitalele|0|m7b5|3.1.3.0.2.x|Open alt
guitalele|0|m7b5|6.10.8.6.6.6|C-shape · 10fr
guitalele|0|m7b5|1.1.5.3.2.1|D-shape · 5fr
guitalele|1|5|4.6.6.x.x.x|E-shape · 4fr
guitalele|1|5|x.x.x.1.4.4|Alt · 1fr
guitalele|1|5|x.x.6.8.9.x|D-shape · 6fr
guitalele|1|5|11.11.x.x.x.x|A-shape · 11fr
guitalele|1|5|x.11.13.8.x.x|C-shape · 11fr
guitalele|1|6|4.3.1.1.1.1|G-shape · 4fr
guitalele|1|6|1.3.1.1.1.1|Alt · 1fr
guitalele|1|6|4.8.6.5.4.4|E-shape · 4fr
guitalele|1|6|8.6.6.8.6.8|D-shape · 6fr
guitalele|1|6|11.11.10.10.x.x|C-shape · 11fr
guitalele|1|7|4.3.1.1.1.2|G-shape · 4fr
guitalele|1|7|2.3.1.1.1.2|Alt · 1fr
guitalele|1|7|8.6.6.8.7.x|D-shape · 6fr
guitalele|1|9|4.1.1.1.1.2|G-shape · 4fr
guitalele|1|9|4.6.4.5.4.6|E-shape · 4fr
guitalele|1|9|2.1.1.1.1.2|Alt · 1fr
guitalele|1|9|6.6.6.8.7.8|D-shape · 6fr
guitalele|1|9|4.1.1.3.1.2|G-shape alt · 4fr
guitalele|1|major|4.3.1.1.1.4|G-shape · 4fr
guitalele|1|major|8.11.10.8.9.8|C-shape · 11fr
guitalele|1|major|x.3.1.1.1.4|Alt · 1fr
guitalele|1|m|4.2.1.1.0.4|Open
guitalele|1|m|7.6.6.4.4.4|D-shape · 6fr
guitalele|1|m|x.2.1.1.0.4|Open alt
guitalele|1|m7|4.2.1.1.0.2|Open
guitalele|1|m7|2.2.1.1.0.2|Open alt
guitalele|1|m7|2.2.6.4.4.2|D-shape · 6fr
guitalele|1|maj7|4.3.1.1.1.3|G-shape · 4fr
guitalele|1|maj7|3.3.1.1.1.3|Alt · 1fr
guitalele|1|maj7|8.11.10.8.8.8|C-shape · 11fr
guitalele|1|sus2|4.1.1.1.4.4|G-shape · 4fr
guitalele|1|sus2|4.6.8.8.4.4|E-shape · 4fr
guitalele|1|sus2|6.6.6.8.9.6|D-shape · 6fr
guitalele|1|sus2|6.6.8.8.9.6|Alt · 9fr
guitalele|1|sus4|9.6.6.6.9.9|D-shape · 6fr
guitalele|1|sus4|4.4.1.1.2.x|G-shape · 4fr
guitalele|1|sus4|x.4.1.1.2.4|Alt · 1fr
guitalele|1|m6|4.6.6.4.6.4|E-shape · 4fr
guitalele|1|m6|4.2.1.1.4.1|G-shape · 4fr
guitalele|1|m6|1.2.1.1.0.4|Open
guitalele|1|m6|7.6.6.8.6.7|D-shape · 6fr
guitalele|1|m6|x.11.9.10.9.11|C-shape · 11fr
guitalele|1|add9|4.1.1.1.1.4|G-shape · 4fr
guitalele|1|add9|4.6.8.5.4.4|E-shape · 4fr
guitalele|1|add9|8.11.8.8.9.8|C-shape · 11fr
guitalele|1|add9|6.6.6.8.9.8|D-shape · 6fr
guitalele|1|add9|6.6.10.8.9.6|Alt · 9fr
guitalele|1|dim|4.2.0.4.0.4|Open
guitalele|1|dim|7.11.9.7.9.7|C-shape · 11fr
guitalele|1|dim|x.2.0.4.0.4|Open alt
guitalele|1|dim|4.5.6.4.x.x|E-shape · 4fr
guitalele|1|dim|x.x.6.4.3.4|D-shape · 6fr
guitalele|1|dim7|4.5.6.4.6.4|E-shape · 4fr
guitalele|1|dim7|4.2.0.1.0.1|Open
guitalele|1|dim7|1.2.0.1.0.1|Open alt
guitalele|1|dim7|x.11.9.10.9.10|C-shape · 11fr
guitalele|1|dim7|7.8.6.7.6.x|D-shape · 6fr
guitalele|1|aug|4.3.2.1.1.0|Open
guitalele|1|aug|0.3.2.1.1.0|Open alt
guitalele|1|aug|8.7.6.5.5.x|D-shape · 6fr
guitalele|1|aug|x.11.10.9.9.x|C-shape · 11fr
guitalele|1|aug|4.7.6.5.x.x|E-shape · 4fr
guitalele|1|7sus4|4.4.4.6.4.4|E-shape · 4fr
guitalele|1|7sus4|9.9.11.11.9.11|Alt · 9fr
guitalele|1|7sus4|9.6.6.6.7.9|D-shape · 6fr
guitalele|1|7sus4|11.11.11.11.x.x|A-shape · 11fr
guitalele|1|7sus4|9.11.13.11.9.9|C-shape · 11fr
guitalele|1|m7b5|4.2.0.4.0.2|Open
guitalele|1|m7b5|4.5.4.4.7.4|E-shape · 4fr
guitalele|1|m7b5|2.2.0.1.0.2|Open alt
guitalele|1|m7b5|7.11.9.7.7.7|C-shape · 11fr
guitalele|1|m7b5|2.2.6.4.3.2|D-shape · 6fr
guitalele|2|5|x.0.2.2.x.x|Open
guitalele|2|5|5.7.7.x.x.x|E-shape · 5fr
guitalele|2|5|x.x.x.2.5.5|Alt · 2fr
guitalele|2|5|x.x.7.9.10.x|D-shape · 7fr
guitalele|2|5|x.12.7.9.x.x|C-shape · 12fr
guitalele|2|6|0.0.2.2.2.2|Open
guitalele|2|6|5.4.2.2.2.2|G-shape · 5fr
guitalele|2|6|0.4.2.2.2.2|Open alt
guitalele|2|6|5.9.7.6.5.5|E-shape · 5fr
guitalele|2|6|9.7.7.9.7.9|D-shape · 7fr
guitalele|2|7|5.4.2.2.2.3|G-shape · 5fr
guitalele|2|7|0.4.2.2.2.3|Open alt
guitalele|2|7|9.7.7.9.8.x|D-shape · 7fr
guitalele|2|9|5.2.2.2.2.3|G-shape · 5fr
guitalele|2|9|5.7.5.6.5.7|E-shape · 5fr
guitalele|2|9|0.2.2.2.2.3|Open
guitalele|2|9|0.0.2.4.2.3|Open alt
guitalele|2|9|7.7.7.9.8.9|D-shape · 7fr
guitalele|2|major|5.4.2.2.2.5|G-shape · 5fr
guitalele|2|major|0.4.2.2.2.0|Open alt
guitalele|2|major|9.12.11.9.10.9|C-shape · 12fr
guitalele|2|m|0.3.2.2.1.0|Open alt
guitalele|2|m|8.7.7.5.5.5|D-shape · 7fr
guitalele|2|m|5.3.2.2.5.x|G-shape · 5fr
guitalele|2|m7|8.7.5.5.5.5|Alt · 5fr
guitalele|2|m7|3.3.7.5.5.3|D-shape · 7fr
guitalele|2|m7|8.12.10.9.8.8|C-shape · 12fr
guitalele|2|maj7|5.4.2.2.2.4|G-shape · 5fr
guitalele|2|maj7|0.4.2.2.2.4|Open alt
guitalele|2|maj7|4.4.7.6.5.4|D-shape · 7fr
guitalele|2|sus2|0.2.2.2.0.0|Open alt
guitalele|2|sus2|5.2.2.2.5.5|G-shape · 5fr
guitalele|2|sus2|5.7.9.9.5.5|E-shape · 5fr
guitalele|2|sus2|7.7.7.9.10.7|D-shape · 7fr
guitalele|2|sus4|10.7.7.7.10.10|D-shape · 7fr
guitalele|2|sus4|5.5.2.2.3.x|G-shape · 5fr
guitalele|2|sus4|x.5.2.2.3.5|Alt · 2fr
guitalele|2|m6|5.7.7.5.7.5|E-shape · 5fr
guitalele|2|m6|5.3.2.2.5.2|G-shape · 5fr
guitalele|2|m6|0.0.2.2.1.2|Open
guitalele|2|m6|2.3.2.2.5.2|Alt · 2fr
guitalele|2|m6|8.7.7.9.7.8|D-shape · 7fr
guitalele|2|add9|0.2.2.2.2.0|Open
guitalele|2|add9|5.2.2.2.2.5|G-shape · 5fr
guitalele|2|add9|0.0.2.4.2.0|Open alt
guitalele|2|add9|5.7.9.6.5.5|E-shape · 5fr
guitalele|2|add9|7.7.7.9.10.9|D-shape · 7fr
guitalele|2|dim|5.3.1.2.1.x|G-shape · 5fr
guitalele|2|dim|x.0.1.2.1.x|Open
guitalele|2|dim|5.6.7.5.x.x|E-shape · 5fr
guitalele|2|dim|8.12.10.8.10.8|C-shape · 12fr
guitalele|2|dim|x.3.1.2.1.5|Alt · 2fr
guitalele|2|dim7|5.6.7.5.7.5|E-shape · 5fr
guitalele|2|dim7|2.0.1.2.1.2|Open
guitalele|2|dim7|2.3.4.2.4.2|Alt · 2fr
guitalele|2|dim7|5.6.4.5.4.x|G-shape · 5fr
guitalele|2|dim7|8.9.7.8.7.x|D-shape · 7fr
guitalele|2|aug|x.0.3.2.2.1|Open
guitalele|2|aug|5.4.3.2.2.x|G-shape · 5fr
guitalele|2|aug|9.8.7.6.6.x|D-shape · 7fr
guitalele|2|aug|x.4.3.2.2.5|Alt · 2fr
guitalele|2|aug|5.8.7.6.x.x|E-shape · 5fr
guitalele|2|7sus4|5.5.5.7.5.5|E-shape · 5fr
guitalele|2|7sus4|0.0.0.0.3.0|Open
guitalele|2|7sus4|10.7.7.7.8.10|D-shape · 7fr
guitalele|2|7sus4|10.10.12.12.10.12|Alt · 10fr
guitalele|2|7sus4|x.12.7.7.8.12|C-shape · 12fr
guitalele|2|m7b5|5.6.5.5.8.5|E-shape · 5fr
guitalele|2|m7b5|3.0.1.0.1.3|Open
guitalele|2|m7b5|8.10.10.8.10.8|Alt · 10fr
guitalele|2|m7b5|3.3.7.5.4.3|D-shape · 7fr
guitalele|2|m7b5|8.12.10.8.8.8|C-shape · 12fr
guitalele|3|5|x.1.3.3.x.x|A-shape · 1fr
guitalele|3|5|6.8.8.x.x.x|E-shape · 6fr
guitalele|3|5|x.x.x.3.6.6|Alt · 3fr
guitalele|3|5|x.x.8.10.11.x|D-shape · 8fr
guitalele|3|5|x.13.8.10.x.x|C-shape · 13fr
guitalele|3|6|6.5.3.3.3.3|G-shape · 6fr
guitalele|3|6|1.1.0.0.3.3|Open
guitalele|3|6|3.5.3.3.3.3|Alt · 3fr
guitalele|3|6|6.10.8.7.6.6|E-shape · 6fr
guitalele|3|6|10.8.8.10.8.10|D-shape · 8fr
guitalele|3|7|6.5.3.3.3.4|G-shape · 6fr
guitalele|3|7|4.5.3.3.3.4|Alt · 3fr
guitalele|3|7|1.1.0.3.3.4|Open
guitalele|3|9|6.3.3.3.3.4|G-shape · 6fr
guitalele|3|9|6.8.6.7.6.8|E-shape · 6fr
guitalele|3|9|4.3.3.3.3.4|Alt · 3fr
guitalele|3|9|x.1.0.1.1.1|Open
guitalele|3|9|8.8.8.10.9.10|D-shape · 8fr
guitalele|3|major|6.5.3.3.3.6|G-shape · 6fr
guitalele|3|major|x.1.0.3.3.1|Open
guitalele|3|major|x.5.3.3.3.6|Alt · 3fr
guitalele|3|m|9.8.8.6.6.6|D-shape · 8fr
guitalele|3|m|6.4.3.3.6.x|G-shape · 6fr
guitalele|3|m|x.4.3.3.6.6|Alt · 3fr
guitalele|3|m7|9.8.6.6.6.6|Alt · 6fr
guitalele|3|m7|4.4.8.6.6.4|D-shape · 8fr
guitalele|3|m7|9.13.11.10.9.9|C-shape · 13fr
guitalele|3|maj7|6.5.3.3.3.5|G-shape · 6fr
guitalele|3|maj7|1.0.0.3.3.1|Open
guitalele|3|maj7|5.5.8.7.6.5|D-shape · 8fr
guitalele|3|sus2|6.3.3.3.6.6|G-shape · 6fr
guitalele|3|sus2|6.8.10.10.6.6|E-shape · 6fr
guitalele|3|sus2|1.3.3.3.1.1|Alt · 3fr
guitalele|3|sus2|8.8.8.10.11.8|D-shape · 8fr
guitalele|3|sus4|11.8.8.8.11.11|D-shape · 8fr
guitalele|3|sus4|6.6.3.3.4.x|G-shape · 6fr
guitalele|3|sus4|x.6.3.3.4.6|Alt · 3fr
guitalele|3|m6|6.8.8.6.8.6|E-shape · 6fr
guitalele|3|m6|6.4.3.3.6.3|G-shape · 6fr
guitalele|3|m6|1.1.3.0.2.3|Open
guitalele|3|m6|3.4.3.3.6.3|Alt · 3fr
guitalele|3|m6|9.8.8.10.8.9|D-shape · 8fr
guitalele|3|add9|6.3.3.3.3.6|G-shape · 6fr
guitalele|3|add9|6.8.10.7.6.6|E-shape · 6fr
guitalele|3|add9|8.8.8.10.11.10|D-shape · 8fr
guitalele|3|add9|1.1.3.5.3.1|A-shape · 1fr
guitalele|3|add9|1.5.3.3.1.1|Alt · 3fr
guitalele|3|dim|0.4.2.3.2.0|Open
guitalele|3|dim|0.1.2.3.2.0|Open alt
guitalele|3|dim|6.4.2.3.2.x|G-shape · 6fr
guitalele|3|dim|6.7.8.6.x.x|E-shape · 6fr
guitalele|3|dim|x.1.2.3.2.x|A-shape · 1fr
guitalele|3|dim7|6.7.8.6.8.6|E-shape · 6fr
guitalele|3|dim7|0.1.2.0.2.0|Open
guitalele|3|dim7|0.4.2.3.2.3|Open alt
guitalele|3|dim7|6.7.5.6.5.x|G-shape · 6fr
guitalele|3|dim7|9.10.8.9.8.x|D-shape · 8fr
guitalele|3|aug|x.1.0.3.3.2|Open
guitalele|3|aug|6.5.4.3.3.x|G-shape · 6fr
guitalele|3|aug|10.9.8.7.7.x|D-shape · 8fr
guitalele|3|aug|x.5.4.3.3.6|Alt · 3fr
guitalele|3|aug|6.9.8.7.x.x|E-shape · 6fr
guitalele|3|7sus4|6.6.6.8.6.6|E-shape · 6fr
guitalele|3|7sus4|1.1.1.1.4.1|A-shape · 1fr
guitalele|3|7sus4|11.8.8.8.9.11|D-shape · 8fr
guitalele|3|7sus4|x.6.6.8.6.6|Alt · 6fr
guitalele|3|7sus4|x.13.8.8.9.13|C-shape · 13fr
guitalele|3|m7b5|6.7.6.6.9.6|E-shape · 6fr
guitalele|3|m7b5|0.1.2.1.2.0|Open
guitalele|3|m7b5|0.4.2.3.2.4|Open alt
guitalele|3|m7b5|4.4.8.6.5.4|D-shape · 8fr
guitalele|3|m7b5|x.1.2.1.2.4|A-shape · 1fr
guitalele|4|5|x.2.4.4.x.x|A-shape · 2fr
guitalele|4|5|7.9.9.x.x.x|E-shape · 7fr
guitalele|4|5|x.x.x.4.0.2|Open
guitalele|4|5|x.x.9.11.7.x|D-shape · 9fr
guitalele|4|5|x.x.4.4.0.x|Open alt
guitalele|4|6|7.6.4.4.4.4|G-shape · 7fr
guitalele|4|6|2.2.1.1.0.2|Open
guitalele|4|6|4.6.4.4.4.4|Alt · 4fr
guitalele|4|6|7.11.9.8.7.7|E-shape · 7fr
guitalele|4|6|11.9.9.11.9.11|D-shape · 9fr
guitalele|4|7|7.6.4.4.4.5|G-shape · 7fr
guitalele|4|7|2.0.1.2.0.2|Open alt
guitalele|4|9|7.4.4.4.4.5|G-shape · 7fr
guitalele|4|9|7.9.7.8.7.9|E-shape · 7fr
guitalele|4|9|5.4.4.4.4.5|Alt · 4fr
guitalele|4|9|9.9.9.11.10.11|D-shape · 9fr
guitalele|4|9|7.4.4.6.4.5|G-shape alt · 7fr
guitalele|4|major|7.6.4.4.4.7|G-shape · 7fr
guitalele|4|major|x.2.1.4.0.2|Open
guitalele|4|major|x.6.4.4.4.7|Alt · 4fr
guitalele|4|m|2.2.0.4.0.2|Open
guitalele|4|m|10.9.9.7.7.7|D-shape · 9fr
guitalele|4|m|7.5.4.4.7.x|G-shape · 7fr
guitalele|4|m7|2.0.0.2.0.2|Open
guitalele|4|m7|2.2.0.2.0.2|Open alt
guitalele|4|m7|5.5.9.7.7.5|D-shape · 9fr
guitalele|4|maj7|7.6.4.4.4.6|G-shape · 7fr
guitalele|4|maj7|2.1.1.3.0.2|Open
guitalele|4|maj7|6.6.9.8.7.6|D-shape · 9fr
guitalele|4|sus2|7.4.4.4.7.7|G-shape · 7fr
guitalele|4|sus2|7.9.11.11.7.7|E-shape · 7fr
guitalele|4|sus2|2.4.4.4.2.2|Alt · 4fr
guitalele|4|sus2|9.9.9.11.12.9|D-shape · 9fr
guitalele|4|sus4|0.2.4.4.0.0|Open
guitalele|4|sus4|7.7.4.4.5.x|G-shape · 7fr
guitalele|4|sus4|12.9.9.9.12.12|D-shape · 9fr
guitalele|4|m6|7.9.9.7.9.7|E-shape · 7fr
guitalele|4|m6|7.5.4.4.7.4|G-shape · 7fr
guitalele|4|m6|2.2.0.1.0.2|Open
guitalele|4|m6|4.5.4.4.7.4|Alt · 4fr
guitalele|4|m6|10.9.9.11.9.10|D-shape · 9fr
guitalele|4|add9|7.4.4.4.4.7|G-shape · 7fr
guitalele|4|add9|7.9.11.8.7.7|E-shape · 7fr
guitalele|4|add9|2.2.4.6.4.2|A-shape · 2fr
guitalele|4|add9|2.6.4.4.2.2|Alt · 4fr
guitalele|4|add9|9.9.9.11.12.11|D-shape · 9fr
guitalele|4|dim|1.2.0.4.0.1|Open
guitalele|4|dim|7.8.9.7.12.7|E-shape · 7fr
guitalele|4|dim|7.5.3.4.3.x|G-shape · 7fr
guitalele|4|dim|x.2.3.4.3.x|A-shape · 2fr
guitalele|4|dim|x.5.3.4.3.7|Alt · 4fr
guitalele|4|dim7|7.8.9.7.9.7|E-shape · 7fr
guitalele|4|dim7|1.2.0.1.0.1|Open
guitalele|4|dim7|4.5.6.4.6.4|Alt · 4fr
guitalele|4|dim7|7.8.6.7.6.x|G-shape · 7fr
guitalele|4|dim7|10.11.9.10.9.x|D-shape · 9fr
guitalele|4|aug|3.2.1.0.0.3|Open
guitalele|4|aug|7.6.5.4.4.x|G-shape · 7fr
guitalele|4|aug|11.10.9.8.8.x|D-shape · 9fr
guitalele|4|aug|x.6.5.4.4.7|Alt · 4fr
guitalele|4|aug|7.10.9.8.x.x|E-shape · 7fr
guitalele|4|7sus4|7.7.7.9.7.7|E-shape · 7fr
guitalele|4|7sus4|0.0.2.2.0.2|Open
guitalele|4|7sus4|2.2.2.2.0.0|Open alt
guitalele|4|7sus4|2.2.2.2.5.2|A-shape · 2fr
guitalele|4|7sus4|5.9.9.9.5.5|D-shape · 9fr
guitalele|4|m7b5|7.8.7.7.10.7|E-shape · 7fr
guitalele|4|m7b5|1.0.0.2.0.1|Open
guitalele|4|m7b5|1.2.0.2.0.1|Open alt
guitalele|4|m7b5|5.5.9.7.6.5|D-shape · 9fr
guitalele|4|m7b5|x.2.3.2.3.5|A-shape · 2fr
guitalele|5|5|x.3.5.5.x.x|A-shape · 3fr
guitalele|5|5|8.10.10.x.x.x|E-shape · 8fr
guitalele|5|5|x.x.x.5.8.8|Alt · 5fr
guitalele|5|5|x.10.10.x.x.x|D-shape · 10fr
guitalele|5|5|x.x.x.5.1.3|Alt 2 · 5fr
guitalele|5|6|8.7.5.5.5.5|G-shape · 8fr
guitalele|5|6|0.0.2.0.1.0|Open
guitalele|5|6|3.3.7.5.5.3|A-shape · 3fr
guitalele|5|6|8.12.10.9.8.8|E-shape · 8fr
guitalele|5|6|12.10.10.12.10.12|D-shape · 10fr
guitalele|5|7|0.1.2.0.1.0|Open
guitalele|5|7|8.7.5.5.5.6|G-shape · 8fr
guitalele|5|7|3.3.2.3.x.x|C-shape · 3fr
guitalele|5|9|0.1.0.0.1.0|Open
guitalele|5|9|8.5.5.5.5.6|G-shape · 8fr
guitalele|5|9|8.10.8.9.8.10|E-shape · 8fr
guitalele|5|9|0.3.0.3.3.3|Open alt
guitalele|5|9|10.10.10.12.11.12|D-shape · 10fr
guitalele|5|major|8.7.5.5.5.8|G-shape · 8fr
guitalele|5|major|x.7.5.5.5.8|Alt · 5fr
guitalele|5|m|11.10.10.8.8.8|D-shape · 10fr
guitalele|5|m|x.3.1.0.1.3|Open
guitalele|5|m|8.6.5.5.8.x|G-shape · 8fr
guitalele|5|m7|3.1.1.3.1.3|Alt · 1fr
guitalele|5|m7|x.3.1.3.1.3|C-shape · 3fr
guitalele|5|m7|6.6.10.8.8.6|D-shape · 10fr
guitalele|5|maj7|0.2.2.0.1.0|Open alt
guitalele|5|maj7|8.7.5.5.5.7|G-shape · 8fr
guitalele|5|sus2|8.5.5.5.8.8|G-shape · 8fr
guitalele|5|sus2|3.5.5.5.3.3|Alt · 5fr
guitalele|5|sus2|8.10.12.12.8.8|E-shape · 8fr
guitalele|5|sus4|8.8.5.5.6.x|G-shape · 8fr
guitalele|5|sus4|x.8.10.10.8.8|D-shape · 10fr
guitalele|5|m6|8.10.10.8.10.8|E-shape · 8fr
guitalele|5|m6|8.6.5.5.8.5|G-shape · 8fr
guitalele|5|m6|3.0.1.0.1.3|Open
guitalele|5|m6|3.3.7.5.4.3|A-shape · 3fr
guitalele|5|m6|x.3.1.2.1.3|C-shape · 3fr
guitalele|5|add9|0.3.0.0.3.0|Open
guitalele|5|add9|8.5.5.5.5.8|G-shape · 8fr
guitalele|5|add9|3.3.5.7.5.3|A-shape · 3fr
guitalele|5|add9|3.7.5.5.3.3|Alt · 5fr
guitalele|5|add9|8.10.12.9.8.8|E-shape · 8fr
guitalele|5|dim|8.6.4.5.4.x|G-shape · 8fr
guitalele|5|dim|x.3.1.5.1.2|C-shape · 3fr
guitalele|5|dim|8.9.10.8.x.x|E-shape · 8fr
guitalele|5|dim|x.3.4.5.4.x|A-shape · 3fr
guitalele|5|dim|x.6.4.5.4.8|Alt · 5fr
guitalele|5|dim7|8.9.10.8.10.8|E-shape · 8fr
guitalele|5|dim7|2.0.1.2.1.2|Open
guitalele|5|dim7|2.3.4.2.4.2|C-shape · 3fr
guitalele|5|dim7|8.9.7.8.7.x|G-shape · 8fr
guitalele|5|dim7|x.9.10.8.10.8|D-shape · 10fr
guitalele|5|aug|0.3.2.1.1.0|Open
guitalele|5|aug|8.7.6.5.5.x|G-shape · 8fr
guitalele|5|aug|x.7.6.5.5.8|Alt · 5fr
guitalele|5|aug|8.11.10.9.x.x|E-shape · 8fr
guitalele|5|aug|x.3.6.5.5.x|A-shape · 3fr
guitalele|5|7sus4|8.8.8.10.8.8|E-shape · 8fr
guitalele|5|7sus4|1.1.3.3.1.3|Alt · 1fr
guitalele|5|7sus4|3.3.3.3.6.3|A-shape · 3fr
guitalele|5|7sus4|1.3.5.3.1.1|C-shape · 3fr
guitalele|5|7sus4|6.10.10.10.6.6|D-shape · 10fr
guitalele|5|m7b5|8.9.8.8.11.8|E-shape · 8fr
guitalele|5|m7b5|2.1.1.3.1.2|Alt · 1fr
guitalele|5|m7b5|x.3.1.3.1.2|C-shape · 3fr
guitalele|5|m7b5|6.6.10.8.7.6|D-shape · 10fr
guitalele|5|m7b5|x.3.4.3.4.6|A-shape · 3fr
guitalele|6|5|x.4.6.6.x.x|A-shape · 4fr
guitalele|6|5|9.11.11.x.x.x|E-shape · 9fr
guitalele|6|5|x.x.x.6.9.9|Alt · 6fr
guitalele|6|5|x.11.11.x.x.x|D-shape · 11fr
guitalele|6|5|x.x.x.6.2.4|Alt 2 · 6fr
guitalele|6|6|9.8.6.6.6.6|G-shape · 9fr
guitalele|6|6|1.1.3.1.2.1|Alt · 2fr
guitalele|6|6|4.4.8.6.6.4|A-shape · 4fr
guitalele|6|6|x.4.3.3.6.4|C-shape · 4fr
guitalele|6|6|9.13.11.10.9.9|E-shape · 9fr
guitalele|6|7|9.8.6.6.6.7|G-shape · 9fr
guitalele|6|7|1.2.3.1.2.1|Alt · 2fr
guitalele|6|7|1.4.3.1.0.4|Open
guitalele|6|9|9.6.6.6.6.7|G-shape · 9fr
guitalele|6|9|1.2.1.1.2.1|Alt · 2fr
guitalele|6|9|9.11.9.10.9.11|E-shape · 9fr
guitalele|6|9|1.4.1.1.0.4|Open
guitalele|6|9|11.11.11.13.12.13|D-shape · 11fr
guitalele|6|major|9.8.6.6.6.9|G-shape · 9fr
guitalele|6|major|1.4.3.1.2.1|C-shape · 4fr
guitalele|6|major|x.8.6.6.6.9|Alt · 6fr
guitalele|6|m|0.4.2.1.2.0|Open
guitalele|6|m|9.7.6.6.9.x|G-shape · 9fr
guitalele|6|m|12.11.11.9.9.9|D-shape · 11fr
guitalele|6|m7|0.2.2.1.2.0|Open
guitalele|6|m7|0.4.2.1.0.0|Open alt
guitalele|6|m7|7.7.11.9.9.7|D-shape · 11fr
guitalele|6|maj7|9.8.6.6.6.8|G-shape · 9fr
guitalele|6|maj7|1.3.3.1.2.1|Alt · 2fr
guitalele|6|maj7|1.4.3.1.1.1|C-shape · 4fr
guitalele|6|sus2|9.6.6.6.9.9|G-shape · 9fr
guitalele|6|sus2|4.6.6.6.4.4|Alt · 6fr
guitalele|6|sus2|x.4.1.1.2.4|C-shape · 4fr
guitalele|6|sus2|9.11.13.13.9.9|E-shape · 9fr
guitalele|6|sus4|2.4.6.6.2.2|C-shape · 4fr
guitalele|6|sus4|9.9.6.6.7.x|G-shape · 9fr
guitalele|6|sus4|x.9.11.11.9.9|D-shape · 11fr
guitalele|6|m6|0.1.2.1.2.0|Open
guitalele|6|m6|9.11.11.9.11.9|E-shape · 9fr
guitalele|6|m6|9.7.6.6.9.6|G-shape · 9fr
guitalele|6|m6|0.4.2.3.2.4|Open alt
guitalele|6|m6|4.4.8.6.5.4|A-shape · 4fr
guitalele|6|add9|9.6.6.6.6.9|G-shape · 9fr
guitalele|6|add9|1.4.1.1.2.1|C-shape · 4fr
guitalele|6|add9|4.4.6.8.6.4|A-shape · 4fr
guitalele|6|add9|4.8.6.6.4.4|Alt · 6fr
guitalele|6|add9|9.11.13.10.9.9|E-shape · 9fr
guitalele|6|dim|0.4.2.0.2.0|Open
guitalele|6|dim|9.7.5.6.5.x|G-shape · 9fr
guitalele|6|dim|9.10.11.9.x.x|E-shape · 9fr
guitalele|6|dim|x.4.5.6.5.x|A-shape · 4fr
guitalele|6|dim|x.x.2.0.2.0|Open alt
guitalele|6|dim7|0.1.2.0.2.0|Open
guitalele|6|dim7|9.10.11.9.11.9|E-shape · 9fr
guitalele|6|dim7|0.4.2.3.2.3|Open alt
guitalele|6|dim7|9.10.8.9.8.x|G-shape · 9fr
guitalele|6|dim7|x.10.11.9.11.9|D-shape · 11fr
guitalele|6|aug|9.8.7.6.6.x|G-shape · 9fr
guitalele|6|aug|x.4.3.2.2.5|C-shape · 4fr
guitalele|6|aug|1.0.3.2.2.x|Open
guitalele|6|aug|x.4.7.6.6.x|A-shape · 4fr
guitalele|6|aug|x.x.11.10.10.9|D-shape · 11fr
guitalele|6|7sus4|9.9.9.11.9.9|E-shape · 9fr
guitalele|6|7sus4|2.2.4.4.2.4|Alt · 2fr
guitalele|6|7sus4|4.4.4.4.7.4|A-shape · 4fr
guitalele|6|7sus4|x.4.4.4.0.4|Open
guitalele|6|7sus4|7.11.11.11.7.7|D-shape · 11fr
guitalele|6|m7b5|0.2.2.0.2.0|Open
guitalele|6|m7b5|0.4.2.0.0.0|Open alt
guitalele|6|m7b5|9.10.9.9.12.9|E-shape · 9fr
guitalele|6|m7b5|7.7.11.9.8.7|D-shape · 11fr
guitalele|6|m7b5|x.4.5.4.5.7|A-shape · 4fr
guitalele|7|5|x.x.0.2.3.x|Open
guitalele|7|5|x.5.7.7.x.x|A-shape · 5fr
guitalele|7|5|x.x.x.7.10.10|Alt · 7fr
guitalele|7|5|10.12.12.x.x.x|E-shape · 10fr
guitalele|7|5|10.12.7.x.x.x|G-shape · 10fr
guitalele|7|6|2.0.0.2.0.2|Open
guitalele|7|6|10.9.7.7.7.7|G-shape · 10fr
guitalele|7|6|2.2.4.2.3.2|Alt · 3fr
guitalele|7|6|5.5.9.7.7.5|A-shape · 5fr
guitalele|7|6|x.5.4.4.7.5|C-shape · 5fr
guitalele|7|7|10.9.7.7.7.8|G-shape · 10fr
guitalele|7|7|2.3.4.2.3.2|Alt · 3fr
guitalele|7|9|10.7.7.7.7.8|G-shape · 10fr
guitalele|7|9|0.0.0.2.1.2|Open
guitalele|7|9|0.3.2.2.3.2|Open alt
guitalele|7|9|10.12.10.11.10.12|E-shape · 10fr
guitalele|7|9|2.0.0.2.1.0|Open alt 2
guitalele|7|major|10.9.7.7.7.10|G-shape · 10fr
guitalele|7|major|2.5.4.2.3.2|C-shape · 5fr
guitalele|7|m|10.8.7.7.10.x|G-shape · 10fr
guitalele|7|m|1.0.3.2.3.x|Open alt
guitalele|7|m7|5.3.3.5.3.5|Alt · 3fr
guitalele|7|m7|1.5.3.2.1.1|C-shape · 5fr
guitalele|7|maj7|10.9.7.7.7.9|G-shape · 10fr
guitalele|7|maj7|2.4.4.2.3.2|Alt · 3fr
guitalele|7|sus2|0.0.2.2.3.0|Open alt
guitalele|7|sus2|10.7.7.7.10.10|G-shape · 10fr
guitalele|7|sus2|x.5.2.2.3.5|C-shape · 5fr
guitalele|7|sus4|3.5.7.7.3.3|C-shape · 5fr
guitalele|7|sus4|10.10.7.7.8.x|G-shape · 10fr
guitalele|7|m6|1.0.0.2.0.1|Open
guitalele|7|m6|10.8.7.7.10.7|G-shape · 10fr
guitalele|7|m6|10.12.12.10.12.10|E-shape · 10fr
guitalele|7|m6|7.8.7.7.10.7|Alt · 7fr
guitalele|7|m6|5.5.9.7.6.5|A-shape · 5fr
guitalele|7|add9|10.7.7.7.7.10|G-shape · 10fr
guitalele|7|add9|0.0.0.2.3.2|Open
guitalele|7|add9|0.0.2.2.3.2|Open alt
guitalele|7|add9|2.5.2.2.3.2|C-shape · 5fr
guitalele|7|add9|5.5.7.9.7.5|A-shape · 5fr
guitalele|7|dim|1.5.3.1.3.1|C-shape · 5fr
guitalele|7|dim|10.8.6.7.6.x|G-shape · 10fr
guitalele|7|dim|x.x.0.1.3.1|Open
guitalele|7|dim|x.5.6.7.6.x|A-shape · 5fr
guitalele|7|dim|x.8.6.7.6.10|Alt · 7fr
guitalele|7|dim7|1.2.0.1.0.1|Open
guitalele|7|dim7|1.2.3.1.3.1|Alt · 3fr
guitalele|7|dim7|4.5.6.4.6.4|C-shape · 5fr
guitalele|7|dim7|10.11.12.10.12.10|E-shape · 10fr
guitalele|7|dim7|10.11.9.10.9.x|G-shape · 10fr
guitalele|7|aug|10.9.8.7.7.x|G-shape · 10fr
guitalele|7|aug|x.5.4.3.3.6|C-shape · 5fr
guitalele|7|aug|2.1.0.3.3.x|Open
guitalele|7|aug|x.9.8.7.7.10|Alt · 7fr
guitalele|7|aug|x.5.8.7.7.x|A-shape · 5fr
guitalele|7|7sus4|3.0.0.0.1.3|Open
guitalele|7|7sus4|10.10.10.12.10.10|E-shape · 10fr
guitalele|7|7sus4|3.3.5.5.3.5|Alt · 3fr
guitalele|7|7sus4|5.5.5.5.8.5|A-shape · 5fr
guitalele|7|7sus4|3.5.7.5.3.3|C-shape · 5fr
guitalele|7|m7b5|1.3.3.1.3.1|Alt · 3fr
guitalele|7|m7b5|4.3.0.1.1.1|Open
guitalele|7|m7b5|1.5.3.1.1.1|C-shape · 5fr
guitalele|7|m7b5|10.11.10.10.13.10|E-shape · 10fr
guitalele|7|m7b5|x.5.6.5.6.8|A-shape · 5fr
guitalele|8|5|x.6.8.8.x.x|A-shape · 6fr
guitalele|8|5|x.x.1.3.4.x|D-shape · 1fr
guitalele|8|5|x.x.x.8.11.11|Alt · 8fr
guitalele|8|5|11.13.13.x.x.x|E-shape · 11fr
guitalele|8|5|11.13.8.x.x.x|G-shape · 11fr
guitalele|8|6|11.10.8.8.8.8|G-shape · 11fr
guitalele|8|6|3.3.5.3.4.3|Alt · 4fr
guitalele|8|6|3.1.1.3.1.3|D-shape · 1fr
guitalele|8|6|6.6.10.8.8.6|A-shape · 6fr
guitalele|8|6|x.6.5.5.8.6|C-shape · 6fr
guitalele|8|7|11.10.8.8.8.9|G-shape · 11fr
guitalele|8|7|3.1.1.0.2.3|Open
guitalele|8|7|3.4.5.3.4.3|Alt · 4fr
guitalele|8|9|11.8.8.8.8.9|G-shape · 11fr
guitalele|8|9|3.4.3.3.4.3|Alt · 4fr
guitalele|8|9|1.1.1.0.2.3|Open
guitalele|8|9|11.13.11.12.11.13|E-shape · 11fr
guitalele|8|9|9.8.8.8.8.9|Alt · 8fr
guitalele|8|major|11.10.8.8.8.11|G-shape · 11fr
guitalele|8|major|3.1.1.0.4.3|Open
guitalele|8|major|3.6.5.3.4.3|C-shape · 6fr
guitalele|8|m|11.9.8.8.11.x|G-shape · 11fr
guitalele|8|m|x.6.4.8.4.6|C-shape · 6fr
guitalele|8|m|2.1.1.3.4.x|D-shape · 1fr
guitalele|8|m7|6.4.4.6.4.6|Alt · 4fr
guitalele|8|m7|2.6.4.3.2.2|C-shape · 6fr
guitalele|8|m7|2.1.1.3.2.x|D-shape · 1fr
guitalele|8|maj7|11.10.8.8.8.10|G-shape · 11fr
guitalele|8|maj7|3.1.1.0.3.3|Open
guitalele|8|maj7|3.5.5.3.4.3|Alt · 4fr
guitalele|8|sus2|11.8.8.8.11.11|G-shape · 11fr
guitalele|8|sus2|1.1.1.3.4.1|D-shape · 1fr
guitalele|8|sus2|6.8.8.8.6.6|Alt · 8fr
guitalele|8|sus2|x.6.3.3.4.6|C-shape · 6fr
guitalele|8|sus4|4.1.1.1.4.4|D-shape · 1fr
guitalele|8|sus4|4.6.8.8.4.4|C-shape · 6fr
guitalele|8|sus4|11.11.8.8.9.x|G-shape · 11fr
guitalele|8|m6|11.9.8.8.11.8|G-shape · 11fr
guitalele|8|m6|2.1.1.3.1.2|D-shape · 1fr
guitalele|8|m6|8.9.8.8.11.8|Alt · 8fr
guitalele|8|m6|6.6.10.8.7.6|A-shape · 6fr
guitalele|8|m6|x.6.4.5.4.6|C-shape · 6fr
guitalele|8|add9|11.8.8.8.8.11|G-shape · 11fr
guitalele|8|add9|1.1.1.0.4.3|Open
guitalele|8|add9|3.6.3.3.4.3|C-shape · 6fr
guitalele|8|add9|1.1.3.0.4.3|Open alt
guitalele|8|add9|6.6.8.10.8.6|A-shape · 6fr
guitalele|8|dim|2.6.4.2.4.2|C-shape · 6fr
guitalele|8|dim|11.9.7.8.7.x|G-shape · 11fr
guitalele|8|dim|x.0.4.2.4.2|Open
guitalele|8|dim|2.0.1.2.4.x|Open alt
guitalele|8|dim|x.6.7.8.7.x|A-shape · 6fr
guitalele|8|dim7|2.0.1.2.1.2|Open
guitalele|8|dim7|2.3.4.2.4.2|Alt · 4fr
guitalele|8|dim7|5.6.7.5.7.5|C-shape · 6fr
guitalele|8|dim7|11.12.13.11.13.11|E-shape · 11fr
guitalele|8|dim7|11.12.10.11.10.x|G-shape · 11fr
guitalele|8|aug|3.2.1.0.0.3|Open
guitalele|8|aug|11.10.9.8.8.x|G-shape · 11fr
guitalele|8|aug|x.6.5.4.4.7|C-shape · 6fr
guitalele|8|aug|x.10.9.8.8.11|Alt · 8fr
guitalele|8|aug|x.6.9.8.8.x|A-shape · 6fr
guitalele|8|7sus4|4.4.6.6.4.6|Alt · 4fr
guitalele|8|7sus4|6.6.6.6.9.6|A-shape · 6fr
guitalele|8|7sus4|4.1.1.1.2.4|D-shape · 1fr
guitalele|8|7sus4|11.11.11.13.11.11|E-shape · 11fr
guitalele|8|7sus4|4.6.8.6.4.4|C-shape · 6fr
guitalele|8|m7b5|2.4.4.2.4.2|Alt · 4fr
guitalele|8|m7b5|2.6.4.2.2.2|C-shape · 6fr
guitalele|8|m7b5|2.0.1.2.2.x|Open
guitalele|8|m7b5|x.6.7.6.7.9|A-shape · 6fr
guitalele|8|m7b5|11.12.11.11.x.x|E-shape · 11fr
guitalele|9|5|0.2.2.x.x.x|Open
guitalele|9|5|x.x.2.4.0.x|Open alt
guitalele|9|5|x.7.9.9.x.x|A-shape · 7fr
guitalele|9|5|x.x.x.4.0.0|Open alt 2
guitalele|9|5|12.7.9.x.x.x|G-shape · 12fr
guitalele|9|6|0.2.2.1.2.0|Open
guitalele|9|6|4.2.2.4.2.0|Open alt
guitalele|9|6|4.4.6.4.5.4|Alt · 5fr
guitalele|9|6|12.11.9.9.9.9|G-shape · 12fr
guitalele|9|6|7.7.11.9.9.7|A-shape · 7fr
guitalele|9|7|4.2.0.4.0.0|Open alt
guitalele|9|7|4.2.2.4.3.0|Open alt 2
guitalele|9|7|12.11.9.9.9.10|G-shape · 12fr
guitalele|9|9|0.2.0.1.0.2|Open
guitalele|9|9|2.2.0.1.0.0|Open alt
guitalele|9|9|2.2.2.4.3.4|D-shape · 2fr
guitalele|9|9|12.9.9.9.9.10|G-shape · 12fr
guitalele|9|9|7.7.12.11.9.7|A-shape · 7fr
guitalele|9|major|4.2.2.4.0.0|Open alt
guitalele|9|major|4.7.6.4.5.4|C-shape · 7fr
guitalele|9|major|12.11.9.9.9.12|G-shape · 12fr
guitalele|9|m|3.2.2.0.0.0|Open alt
guitalele|9|m|x.7.5.9.5.7|C-shape · 7fr
guitalele|9|m|12.10.9.9.12.x|G-shape · 12fr
guitalele|9|m7|3.2.0.0.0.0|Open alt
guitalele|9|m7|3.2.2.0.3.0|Open alt 2
guitalele|9|m7|3.7.5.4.3.3|C-shape · 7fr
guitalele|9|maj7|4.2.1.1.0.0|Open alt
guitalele|9|maj7|4.2.2.4.4.0|Open alt 2
guitalele|9|maj7|4.7.6.4.4.4|C-shape · 7fr
guitalele|9|sus2|0.2.4.4.0.0|Open
guitalele|9|sus2|2.2.2.4.0.0|Open alt
guitalele|9|sus2|2.2.4.4.0.0|Open alt 2
guitalele|9|sus2|12.9.9.9.12.12|G-shape · 12fr
guitalele|9|sus4|5.2.2.2.5.5|D-shape · 2fr
guitalele|9|sus4|5.7.9.9.5.5|C-shape · 7fr
guitalele|9|sus4|12.7.7.9.10.7|G-shape · 12fr
guitalele|9|m6|0.2.2.0.2.0|Open
guitalele|9|m6|3.2.2.0.2.0|Open alt
guitalele|9|m6|12.10.9.9.12.9|G-shape · 12fr
guitalele|9|m6|7.7.11.9.8.7|A-shape · 7fr
guitalele|9|m6|x.7.5.6.5.7|C-shape · 7fr
guitalele|9|add9|0.2.2.1.0.2|Open
guitalele|9|add9|2.2.2.1.0.0|Open alt
guitalele|9|add9|4.2.4.4.0.0|Open alt 2
guitalele|9|add9|4.7.4.4.5.4|C-shape · 7fr
guitalele|9|add9|12.9.9.9.9.12|G-shape · 12fr
guitalele|9|dim|3.7.5.3.5.3|C-shape · 7fr
guitalele|9|dim|0.1.2.0.x.x|Open
guitalele|9|dim|12.10.8.9.8.x|G-shape · 12fr
guitalele|9|dim|x.7.8.9.8.x|A-shape · 7fr
guitalele|9|dim|3.1.2.0.x.x|Open alt
guitalele|9|dim7|0.1.2.0.2.0|Open
guitalele|9|dim7|3.1.2.0.2.0|Open alt
guitalele|9|dim7|3.4.5.3.5.3|Alt · 5fr
guitalele|9|dim7|6.7.8.6.8.6|C-shape · 7fr
guitalele|9|dim7|12.13.11.12.11.x|G-shape · 12fr
guitalele|9|aug|0.3.2.1.1.0|Open
guitalele|9|aug|4.3.2.1.1.0|Open alt
guitalele|9|aug|x.7.6.5.5.8|C-shape · 7fr
guitalele|9|aug|12.11.10.9.9.x|G-shape · 12fr
guitalele|9|aug|x.7.10.9.9.x|A-shape · 7fr
guitalele|9|7sus4|0.0.0.2.0.0|Open
guitalele|9|7sus4|5.5.7.7.5.7|Alt · 5fr
guitalele|9|7sus4|7.7.7.7.10.7|A-shape · 7fr
guitalele|9|7sus4|5.2.2.2.3.5|D-shape · 2fr
guitalele|9|7sus4|12.7.7.7.10.7|G-shape · 12fr
guitalele|9|m7b5|0.1.0.0.3.0|Open
guitalele|9|m7b5|3.1.0.0.3.0|Open alt
guitalele|9|m7b5|3.1.2.0.3.0|Open alt 2
guitalele|9|m7b5|3.7.5.3.3.3|C-shape · 7fr
guitalele|9|m7b5|x.7.8.7.8.10|A-shape · 7fr
guitalele|10|5|1.3.3.x.x.x|E-shape · 1fr
guitalele|10|5|x.8.10.10.x.x|A-shape · 8fr
guitalele|10|5|x.x.3.5.6.x|D-shape · 3fr
guitalele|10|5|x.x.x.10.6.8|Alt · 10fr
guitalele|10|5|13.8.10.x.x.x|G-shape · 13fr
guitalele|10|6|1.0.0.2.1.1|Open
guitalele|10|6|1.5.3.2.1.1|E-shape · 1fr
guitalele|10|6|5.5.7.5.6.5|Alt · 6fr
guitalele|10|6|5.3.3.5.3.5|D-shape · 3fr
guitalele|10|6|x.8.7.7.10.8|C-shape · 8fr
guitalele|10|7|1.0.1.2.1.x|Open
guitalele|10|7|5.6.7.5.6.5|Alt · 6fr
guitalele|10|7|5.3.3.5.4.x|D-shape · 3fr
guitalele|10|9|1.0.1.0.1.1|Open
guitalele|10|9|1.3.1.2.1.3|E-shape · 1fr
guitalele|10|9|5.6.5.5.6.5|Alt · 6fr
guitalele|10|9|3.3.3.5.4.5|D-shape · 3fr
guitalele|10|9|8.8.13.12.10.8|A-shape · 8fr
guitalele|10|major|1.0.3.2.1.x|Open
guitalele|10|major|5.8.7.5.6.5|C-shape · 8fr
guitalele|10|major|x.0.3.2.1.1|Open alt
guitalele|10|m|4.3.3.1.1.1|D-shape · 3fr
guitalele|10|m|x.8.6.10.6.8|C-shape · 8fr
guitalele|10|m|13.11.10.10.13.x|G-shape · 13fr
guitalele|10|m7|4.3.1.1.1.1|Alt · 1fr
guitalele|10|m7|4.8.6.5.4.4|C-shape · 8fr
guitalele|10|m7|4.3.3.5.4.x|D-shape · 3fr
guitalele|10|maj7|1.0.2.2.1.0|Open alt
guitalele|10|maj7|0.0.2.2.1.1|Open alt 2
guitalele|10|sus2|1.3.5.5.1.1|E-shape · 1fr
guitalele|10|sus2|3.3.3.0.1.1|Open
guitalele|10|sus2|8.10.10.10.8.8|Alt · 10fr
guitalele|10|sus2|1.3.3.0.1.x|Open alt
guitalele|10|sus4|6.3.3.3.6.6|D-shape · 3fr
guitalele|10|sus4|6.8.10.10.6.6|C-shape · 8fr
guitalele|10|sus4|13.8.8.10.11.8|G-shape · 13fr
guitalele|10|m6|1.3.3.1.3.1|E-shape · 1fr
guitalele|10|m6|4.3.0.1.1.1|Open
guitalele|10|m6|4.3.3.5.3.4|D-shape · 3fr
guitalele|10|m6|1.3.0.1.1.x|Open alt
guitalele|10|m6|x.8.6.7.6.8|C-shape · 8fr
guitalele|10|add9|1.0.3.0.1.1|Open
guitalele|10|add9|3.0.3.0.1.1|Open alt
guitalele|10|add9|1.3.5.2.1.1|E-shape · 1fr
guitalele|10|add9|5.8.5.5.6.5|C-shape · 8fr
guitalele|10|add9|3.3.7.5.6.3|Alt · 6fr
guitalele|10|dim|1.2.3.1.0.4|Open
guitalele|10|dim|4.8.6.4.6.4|C-shape · 8fr
guitalele|10|dim|4.2.3.4.0.x|Open alt
guitalele|10|dim|1.2.3.1.x.x|E-shape · 1fr
guitalele|10|dim|x.8.9.10.9.x|A-shape · 8fr
guitalele|10|dim7|1.2.0.1.0.1|Open
guitalele|10|dim7|1.2.3.1.3.1|E-shape · 1fr
guitalele|10|dim7|4.5.6.4.6.4|Alt · 6fr
guitalele|10|dim7|7.8.9.7.9.7|C-shape · 8fr
guitalele|10|dim7|4.5.3.4.3.x|D-shape · 3fr
guitalele|10|aug|1.0.3.2.2.x|Open
guitalele|10|aug|x.8.7.6.6.9|C-shape · 8fr
guitalele|10|aug|x.0.3.2.2.1|Open alt
guitalele|10|aug|1.4.3.2.x.x|E-shape · 1fr
guitalele|10|aug|x.8.11.10.10.x|A-shape · 8fr
guitalele|10|7sus4|1.1.1.3.1.1|E-shape · 1fr
guitalele|10|7sus4|6.6.8.8.6.8|Alt · 6fr
guitalele|10|7sus4|8.8.8.8.11.8|A-shape · 8fr
guitalele|10|7sus4|6.3.3.3.4.6|D-shape · 3fr
guitalele|10|7sus4|6.8.10.8.6.6|C-shape · 8fr
guitalele|10|m7b5|1.2.1.1.0.4|Open
guitalele|10|m7b5|1.2.1.1.4.1|E-shape · 1fr
guitalele|10|m7b5|4.6.6.4.6.4|Alt · 6fr
guitalele|10|m7b5|4.8.6.4.4.4|C-shape · 8fr
guitalele|10|m7b5|x.8.9.8.9.11|A-shape · 8fr
guitalele|11|5|2.4.4.x.x.x|E-shape · 2fr
guitalele|11|5|x.9.11.11.x.x|A-shape · 9fr
guitalele|11|5|x.x.4.6.7.x|D-shape · 4fr
guitalele|11|5|x.x.x.11.7.9|Alt · 11fr
guitalele|11|5|x.x.4.6.2.x|D-shape alt · 4fr
guitalele|11|6|2.6.4.3.2.2|E-shape · 2fr
guitalele|11|6|6.6.8.6.7.6|Alt · 7fr
guitalele|11|6|6.4.4.6.4.6|D-shape · 4fr
guitalele|11|6|2.1.1.3.2.x|G-shape · 2fr
guitalele|11|6|x.9.8.8.11.9|C-shape · 9fr
guitalele|11|7|2.4.2.3.2.0|Open
guitalele|11|7|0.4.2.3.2.2|Open alt
guitalele|11|7|0.4.4.3.2.0|Open alt 2
guitalele|11|9|2.1.2.1.2.0|Open
guitalele|11|9|2.4.2.3.2.4|E-shape · 2fr
guitalele|11|9|6.7.6.6.7.6|Alt · 7fr
guitalele|11|9|0.1.4.1.2.0|Open alt
guitalele|11|9|2.1.4.1.2.0|Open alt 2
guitalele|11|major|6.9.8.6.7.6|C-shape · 9fr
guitalele|11|major|x.4.4.3.2.2|D-shape · 4fr
guitalele|11|major|x.x.8.6.7.6|Alt · 7fr
guitalele|11|m|5.4.4.2.2.2|D-shape · 4fr
guitalele|11|m|2.0.4.2.2.x|Open
guitalele|11|m|x.9.7.11.7.9|C-shape · 9fr
guitalele|11|m7|2.0.2.2.2.0|Open
guitalele|11|m7|0.0.2.2.2.2|Open alt
guitalele|11|m7|0.0.4.2.2.0|Open alt 2
guitalele|11|maj7|6.8.8.6.7.6|Alt · 7fr
guitalele|11|maj7|6.9.8.6.6.6|C-shape · 9fr
guitalele|11|maj7|1.1.4.3.2.1|D-shape · 4fr
guitalele|11|sus2|2.4.6.6.2.2|E-shape · 2fr
guitalele|11|sus2|4.4.4.6.7.4|D-shape · 4fr
guitalele|11|sus2|9.11.11.11.9.9|Alt · 11fr
guitalele|11|sus2|x.9.6.6.7.9|C-shape · 9fr
guitalele|11|sus4|7.4.4.4.7.7|D-shape · 4fr
guitalele|11|sus4|2.4.4.4.0.x|Open
guitalele|11|sus4|7.9.11.11.7.7|C-shape · 9fr
guitalele|11|m6|2.4.4.2.4.2|E-shape · 2fr
guitalele|11|m6|5.4.4.6.4.5|D-shape · 4fr
guitalele|11|m6|2.0.1.2.2.x|Open
guitalele|11|m6|x.9.7.8.7.9|C-shape · 9fr
guitalele|11|m6|x.0.1.2.2.2|Open alt
guitalele|11|add9|2.4.6.3.2.2|E-shape · 2fr
guitalele|11|add9|6.9.6.6.7.6|C-shape · 9fr
guitalele|11|add9|4.4.4.6.7.6|D-shape · 4fr
guitalele|11|add9|4.4.8.6.7.4|Alt · 7fr
guitalele|11|add9|2.1.4.1.2.x|G-shape · 2fr
guitalele|11|dim|2.0.4.2.1.x|Open
guitalele|11|dim|5.9.7.5.7.5|C-shape · 9fr
guitalele|11|dim|2.3.4.2.x.x|E-shape · 2fr
guitalele|11|dim|x.0.4.2.1.2|Open alt
guitalele|11|dim|x.9.10.11.10.x|A-shape · 9fr
guitalele|11|dim7|2.0.1.2.1.2|Open
guitalele|11|dim7|2.3.4.2.4.2|E-shape · 2fr
guitalele|11|dim7|5.6.7.5.7.5|Alt · 7fr
guitalele|11|dim7|8.9.10.8.10.8|C-shape · 9fr
guitalele|11|dim7|5.6.4.5.4.x|D-shape · 4fr
guitalele|11|aug|2.1.0.3.3.x|Open
guitalele|11|aug|x.9.8.7.7.10|C-shape · 9fr
guitalele|11|aug|x.1.0.3.3.2|Open alt
guitalele|11|aug|6.5.4.3.3.x|D-shape · 4fr
guitalele|11|aug|2.5.4.3.x.x|E-shape · 2fr
guitalele|11|7sus4|2.2.2.4.2.0|Open
guitalele|11|7sus4|2.2.2.4.2.2|E-shape · 2fr
guitalele|11|7sus4|0.4.4.4.0.0|Open alt
guitalele|11|7sus4|0.2.2.4.2.2|Open alt 2
guitalele|11|7sus4|7.9.11.9.7.7|C-shape · 9fr
guitalele|11|m7b5|2.0.2.2.1.0|Open
guitalele|11|m7b5|2.3.2.2.5.2|E-shape · 2fr
guitalele|11|m7b5|0.0.2.2.1.2|Open alt
guitalele|11|m7b5|0.0.4.2.1.0|Open alt 2
guitalele|11|m7b5|5.9.7.5.5.5|C-shape · 9fr
ukulele|0|5|x.0.3.3|Open
ukulele|0|5|5.7.8.x|C-shape · 5fr
ukulele|0|5|5.7.3.x|G-shape · 5fr
ukulele|0|5|x.x.8.10|E-shape · 8fr
ukulele|0|6|5.7.5.7|C-shape · 5fr
ukulele|0|6|0.0.0.0|Open
ukulele|0|6|2.4.3.3|Alt · 3fr
ukulele|0|6|9.9.8.10|E-shape · 8fr
ukulele|0|7|5.4.3.1|G-shape alt · 5fr
ukulele|0|9|5.4.6.5|G-shape · 5fr
ukulele|0|9|3.2.0.3|Open
ukulele|0|9|7.10.8.7|E-shape · 8fr
ukulele|0|9|9.12.10.13|F-shape · 12fr
ukulele|0|major|0.4.0.3|Open alt
ukulele|0|m|8.7.8.6|E-shape · 8fr
ukulele|0|m7|5.3.3.1|G-shape alt · 5fr
ukulele|0|m7|8.10.8.10|E-shape · 8fr
ukulele|0|maj7|5.4.3.2|G-shape alt · 5fr
ukulele|0|sus2|5.2.3.3|G-shape alt · 5fr
ukulele|0|sus2|7.7.8.10|E-shape · 8fr
ukulele|0|sus4|10.7.8.8|E-shape · 8fr
ukulele|0|m6|5.7.5.6|C-shape · 5fr
ukulele|0|m6|2.3.3.3|Alt · 3fr
ukulele|0|m6|8.9.8.10|E-shape · 8fr
ukulele|0|m6|12.12.11.12|F-shape · 12fr
ukulele|0|add9|5.4.3.5|G-shape · 5fr
ukulele|0|add9|0.2.0.3|Open
ukulele|0|add9|7.7.8.7|E-shape · 8fr
ukulele|0|add9|9.12.10.10|F-shape · 12fr
ukulele|0|dim|5.3.2.3|G-shape · 5fr
ukulele|0|dim|5.6.8.6|C-shape · 5fr
ukulele|0|dim|8.6.8.6|E-shape · 8fr
ukulele|0|dim|x.3.2.3|Alt · 3fr
ukulele|0|dim7|5.6.5.6|C-shape · 5fr
ukulele|0|dim7|2.3.2.3|Alt · 3fr
ukulele|0|dim7|8.9.8.9|E-shape · 8fr
ukulele|0|dim7|11.12.11.12|F-shape · 12fr
ukulele|0|aug|5.4.4.3|G-shape · 5fr
ukulele|0|aug|5.8.8.7|C-shape · 5fr
ukulele|0|aug|1.0.0.3|Open
ukulele|0|aug|1.4.0.3|Open alt
ukulele|0|7sus4|0.0.1.1|Open
ukulele|0|7sus4|5.7.6.8|C-shape · 5fr
ukulele|0|7sus4|3.5.3.3|Alt · 3fr
ukulele|0|7sus4|5.5.3.1|G-shape · 5fr
ukulele|0|m7b5|5.6.6.6|C-shape · 5fr
ukulele|0|m7b5|3.3.2.3|Alt · 3fr
ukulele|0|m7b5|5.3.2.1|G-shape · 5fr
ukulele|0|m7b5|8.10.8.9|E-shape · 8fr
ukulele|1|5|x.1.4.4|A-shape · 1fr
ukulele|1|5|6.8.9.x|C-shape · 6fr
ukulele|1|5|6.8.4.x|G-shape · 6fr
ukulele|1|5|x.x.9.11|E-shape · 9fr
ukulele|1|6|6.8.6.8|C-shape · 6fr
ukulele|1|6|1.1.1.1|A-shape · 1fr
ukulele|1|6|3.5.4.4|Alt · 4fr
ukulele|1|6|10.10.9.11|E-shape · 9fr
ukulele|1|7|1.1.1.2|A-shape · 1fr
ukulele|1|7|6.5.4.2|G-shape alt · 6fr
ukulele|1|9|6.5.7.6|G-shape · 6fr
ukulele|1|9|8.11.9.8|E-shape · 9fr
ukulele|1|9|4.3.1.4|Alt · 4fr
ukulele|1|9|8.5.7.4|Alt 2 · 4fr
ukulele|1|major|10.8.9.8|E-shape · 9fr
ukulele|1|major|1.1.1.4|A-shape · 1fr
ukulele|1|m|1.1.0.4|Open
ukulele|1|m|1.4.0.4|Open alt
ukulele|1|m7|1.1.0.2|Open
ukulele|1|m7|6.4.4.2|G-shape alt · 6fr
ukulele|1|maj7|6.5.4.3|G-shape alt · 6fr
ukulele|1|maj7|1.1.1.3|A-shape · 1fr
ukulele|1|sus2|6.3.4.4|G-shape alt · 6fr
ukulele|1|sus2|8.8.9.11|E-shape · 9fr
ukulele|1|sus2|1.3.4.4|Alt · 4fr
ukulele|1|sus4|1.1.2.4|A-shape · 1fr
ukulele|1|sus4|11.8.9.9|E-shape · 9fr
ukulele|1|m6|6.8.6.7|C-shape · 6fr
ukulele|1|m6|1.1.0.1|Open
ukulele|1|m6|3.4.4.4|Alt · 4fr
ukulele|1|m6|9.10.9.11|E-shape · 9fr
ukulele|1|add9|6.5.4.6|G-shape · 6fr
ukulele|1|add9|8.8.9.8|E-shape · 9fr
ukulele|1|add9|1.3.1.4|Alt · 4fr
ukulele|1|add9|10.13.11.11|F-shape · 13fr
ukulele|1|dim|0.4.0.4|Open
ukulele|1|dim|6.4.3.4|G-shape · 6fr
ukulele|1|dim|6.7.9.7|C-shape · 6fr
ukulele|1|dim|9.7.9.7|E-shape · 9fr
ukulele|1|dim7|6.7.6.7|C-shape · 6fr
ukulele|1|dim7|0.1.0.1|Open
ukulele|1|dim7|3.4.3.4|Alt · 4fr
ukulele|1|dim7|9.10.9.10|E-shape · 9fr
ukulele|1|aug|6.5.5.4|G-shape · 6fr
ukulele|1|aug|2.1.1.0|Open
ukulele|1|aug|6.9.9.8|C-shape · 6fr
ukulele|1|aug|2.1.1.4|A-shape · 1fr
ukulele|1|7sus4|1.1.2.2|A-shape · 1fr
ukulele|1|7sus4|6.8.7.9|C-shape · 6fr
ukulele|1|7sus4|4.6.4.4|Alt · 4fr
ukulele|1|7sus4|6.6.4.2|G-shape · 6fr
ukulele|1|m7b5|6.7.7.7|C-shape · 6fr
ukulele|1|m7b5|0.1.0.2|Open
ukulele|1|m7b5|4.4.3.4|Alt · 4fr
ukulele|1|m7b5|6.4.3.2|G-shape · 6fr
ukulele|2|5|x.2.5.5|A-shape · 2fr
ukulele|2|5|7.9.10.x|C-shape · 7fr
ukulele|2|5|7.9.5.x|G-shape · 7fr
ukulele|2|5|x.x.5.5|Alt · 5fr
ukulele|2|6|7.9.7.9|C-shape · 7fr
ukulele|2|6|2.2.2.2|A-shape · 2fr
ukulele|2|6|4.2.2.0|Open
ukulele|2|6|4.6.5.5|Alt · 5fr
ukulele|2|7|7.6.5.3|G-shape alt · 7fr
ukulele|2|9|7.6.8.7|G-shape · 7fr
ukulele|2|9|5.4.2.5|Alt · 5fr
ukulele|2|9|9.12.10.9|E-shape · 10fr
ukulele|2|9|7.12.12.9|C-shape · 7fr
ukulele|2|major|11.9.10.9|E-shape · 10fr
ukulele|2|m|10.9.10.8|E-shape · 10fr
ukulele|2|m7|7.5.5.3|G-shape alt · 7fr
ukulele|2|maj7|7.6.5.4|G-shape alt · 7fr
ukulele|2|maj7|2.2.2.4|A-shape · 2fr
ukulele|2|sus2|7.4.5.5|G-shape alt · 7fr
ukulele|2|sus2|2.4.5.5|Alt · 5fr
ukulele|2|sus4|0.2.3.0|Open
ukulele|2|sus4|2.2.3.5|A-shape · 2fr
ukulele|2|m6|7.9.7.8|C-shape · 7fr
ukulele|2|m6|2.2.1.2|F-shape · 2fr
ukulele|2|m6|4.5.5.5|Alt · 5fr
ukulele|2|m6|10.11.10.12|E-shape · 10fr
ukulele|2|add9|7.6.5.7|G-shape · 7fr
ukulele|2|add9|9.9.10.9|E-shape · 10fr
ukulele|2|add9|2.4.2.5|Alt · 5fr
ukulele|2|add9|7.9.12.9|C-shape · 7fr
ukulele|2|dim|7.5.4.5|G-shape · 7fr
ukulele|2|dim|7.8.10.8|C-shape · 7fr
ukulele|2|dim|10.8.10.8|E-shape · 10fr
ukulele|2|dim|1.2.1.5|F-shape · 2fr
ukulele|2|dim7|7.8.7.8|C-shape · 7fr
ukulele|2|dim7|1.2.1.2|F-shape · 2fr
ukulele|2|dim7|4.5.4.5|Alt · 5fr
ukulele|2|dim7|10.11.10.11|E-shape · 10fr
ukulele|2|aug|7.6.6.5|G-shape · 7fr
ukulele|2|aug|7.10.10.9|C-shape · 7fr
ukulele|2|aug|3.2.2.1|F-shape · 2fr
ukulele|2|aug|3.2.2.5|A-shape · 2fr
ukulele|2|7sus4|2.2.3.3|A-shape · 2fr
ukulele|2|7sus4|7.9.8.10|C-shape · 7fr
ukulele|2|7sus4|5.7.5.5|Alt · 5fr
ukulele|2|7sus4|7.7.5.3|G-shape · 7fr
ukulele|2|m7b5|7.8.8.8|C-shape · 7fr
ukulele|2|m7b5|1.2.1.3|F-shape · 2fr
ukulele|2|m7b5|5.5.4.5|Alt · 5fr
ukulele|2|m7b5|7.5.4.3|G-shape · 7fr
ukulele|3|5|x.3.6.6|A-shape · 3fr
ukulele|3|5|8.10.11.x|C-shape · 8fr
ukulele|3|5|8.10.6.x|G-shape · 8fr
ukulele|3|5|x.x.6.6|Alt · 6fr
ukulele|3|6|8.10.8.10|C-shape · 8fr
ukulele|3|6|3.3.3.3|A-shape · 3fr
ukulele|3|6|5.7.6.6|Alt · 6fr
ukulele|3|6|5.3.3.1|F-shape · 3fr
ukulele|3|7|3.3.3.4|A-shape · 3fr
ukulele|3|7|8.7.6.4|G-shape alt · 8fr
ukulele|3|9|8.7.9.8|G-shape · 8fr
ukulele|3|9|0.3.1.4|Open
ukulele|3|9|6.5.3.6|Alt · 6fr
ukulele|3|9|10.13.11.10|E-shape · 11fr
ukulele|3|major|0.3.3.1|Open
ukulele|3|major|3.3.3.6|A-shape · 3fr
ukulele|3|m|3.3.2.1|F-shape · 3fr
ukulele|3|m|11.10.11.9|E-shape · 11fr
ukulele|3|m7|8.6.6.4|G-shape alt · 8fr
ukulele|3|m7|3.3.2.4|F-shape · 3fr
ukulele|3|maj7|8.7.6.5|G-shape alt · 8fr
ukulele|3|maj7|3.3.3.5|A-shape · 3fr
ukulele|3|sus2|8.5.6.6|G-shape alt · 8fr
ukulele|3|sus2|3.3.1.1|F-shape · 3fr
ukulele|3|sus2|3.5.6.6|Alt · 6fr
ukulele|3|sus4|1.3.4.1|F-shape · 3fr
ukulele|3|sus4|3.3.4.6|A-shape · 3fr
ukulele|3|m6|8.10.8.9|C-shape · 8fr
ukulele|3|m6|3.3.2.3|F-shape · 3fr
ukulele|3|m6|5.6.6.6|Alt · 6fr
ukulele|3|m6|11.12.11.13|E-shape · 11fr
ukulele|3|add9|8.7.6.8|G-shape · 8fr
ukulele|3|add9|10.10.11.10|E-shape · 11fr
ukulele|3|add9|0.3.1.1|Open
ukulele|3|add9|3.5.3.6|Alt · 6fr
ukulele|3|dim|2.3.2.0|Open
ukulele|3|dim|8.6.5.6|G-shape · 8fr
ukulele|3|dim|8.9.11.9|C-shape · 8fr
ukulele|3|dim|11.9.11.9|E-shape · 11fr
ukulele|3|dim7|8.9.8.9|C-shape · 8fr
ukulele|3|dim7|2.3.2.3|F-shape · 3fr
ukulele|3|dim7|5.6.5.6|Alt · 6fr
ukulele|3|dim7|11.12.11.12|E-shape · 11fr
ukulele|3|aug|8.7.7.6|G-shape · 8fr
ukulele|3|aug|0.3.3.2|Open
ukulele|3|aug|8.11.11.10|C-shape · 8fr
ukulele|3|aug|4.3.3.6|A-shape · 3fr
ukulele|3|7sus4|3.3.4.4|A-shape · 3fr
ukulele|3|7sus4|8.10.9.11|C-shape · 8fr
ukulele|3|7sus4|6.8.6.6|Alt · 6fr
ukulele|3|7sus4|8.8.6.4|G-shape · 8fr
ukulele|3|m7b5|8.9.9.9|C-shape · 8fr
ukulele|3|m7b5|2.3.2.4|F-shape · 3fr
ukulele|3|m7b5|6.6.5.6|Alt · 6fr
ukulele|3|m7b5|8.6.5.4|G-shape · 8fr
ukulele|4|5|x.4.0.2|Open
ukulele|4|5|x.x.0.2|Open alt
ukulele|4|5|x.4.7.7|A-shape · 4fr
ukulele|4|5|9.11.7.x|G-shape · 9fr
ukulele|4|6|9.11.9.11|C-shape · 9fr
ukulele|4|6|4.4.4.4|A-shape · 4fr
ukulele|4|6|1.1.0.2|Open
ukulele|4|6|6.8.7.7|Alt · 7fr
ukulele|4|7|4.4.4.5|A-shape · 4fr
ukulele|4|9|9.8.10.9|G-shape · 9fr
ukulele|4|9|7.6.4.7|Alt · 7fr
ukulele|4|9|1.4.2.5|F-shape · 4fr
ukulele|4|9|7.8.12.9|E-shape · 12fr
ukulele|4|major|1.4.0.2|Open
ukulele|4|major|4.4.4.7|A-shape · 4fr
ukulele|4|m|4.7.7.7|Alt · 7fr
ukulele|4|m7|9.7.7.5|G-shape alt · 9fr
ukulele|4|maj7|9.8.7.6|G-shape alt · 9fr
ukulele|4|maj7|1.3.0.2|Open
ukulele|4|sus2|9.6.7.7|G-shape alt · 9fr
ukulele|4|sus2|4.4.2.2|F-shape · 4fr
ukulele|4|sus2|4.6.7.7|Alt · 7fr
ukulele|4|sus4|4.4.0.0|Open
ukulele|4|sus4|4.4.5.7|A-shape · 4fr
ukulele|4|m6|9.11.9.10|C-shape · 9fr
ukulele|4|m6|0.1.0.2|Open
ukulele|4|m6|4.4.3.4|F-shape · 4fr
ukulele|4|m6|6.7.7.7|Alt · 7fr
ukulele|4|add9|9.8.7.9|G-shape · 9fr
ukulele|4|add9|4.6.4.7|Alt · 7fr
ukulele|4|add9|1.4.2.2|F-shape · 4fr
ukulele|4|add9|11.11.12.11|E-shape · 12fr
ukulele|4|dim|9.7.6.7|G-shape · 9fr
ukulele|4|dim|0.4.0.1|Open
ukulele|4|dim|3.7.3.7|Alt · 7fr
ukulele|4|dim|9.10.12.10|C-shape · 9fr
ukulele|4|dim7|9.10.9.10|C-shape · 9fr
ukulele|4|dim7|0.1.0.1|Open
ukulele|4|dim7|3.4.3.4|F-shape · 4fr
ukulele|4|dim7|6.7.6.7|Alt · 7fr
ukulele|4|aug|9.8.8.7|G-shape · 9fr
ukulele|4|aug|1.0.0.3|Open
ukulele|4|aug|1.4.0.3|Open alt
ukulele|4|aug|5.4.4.7|A-shape · 4fr
ukulele|4|7sus4|2.2.0.2|Open
ukulele|4|7sus4|4.4.5.5|A-shape · 4fr
ukulele|4|7sus4|7.9.7.7|Alt · 7fr
ukulele|4|7sus4|9.9.7.5|G-shape · 9fr
ukulele|4|m7b5|9.10.10.10|C-shape · 9fr
ukulele|4|m7b5|0.2.0.1|Open
ukulele|4|m7b5|3.4.3.5|F-shape · 4fr
ukulele|4|m7b5|7.7.6.7|Alt · 7fr
ukulele|5|5|x.5.8.8|A-shape · 5fr
ukulele|5|5|x.5.1.3|F-shape · 5fr
ukulele|5|5|x.0.1.3|Open
ukulele|5|5|x.x.8.8|Alt · 8fr
ukulele|5|6|5.5.5.5|A-shape · 5fr
ukulele|5|6|10.12.10.12|C-shape · 10fr
ukulele|5|6|2.2.1.3|E-shape · 1fr
ukulele|5|6|7.9.8.8|Alt · 8fr
ukulele|5|7|5.5.5.6|A-shape · 5fr
ukulele|5|9|10.9.11.10|G-shape · 10fr
ukulele|5|9|0.3.1.0|Open
ukulele|5|9|8.7.5.8|Alt · 8fr
ukulele|5|9|2.5.3.6|F-shape · 5fr
ukulele|5|major|5.5.5.3|F-shape · 5fr
ukulele|5|m|1.0.1.3|Open
ukulele|5|m|5.5.4.3|F-shape · 5fr
ukulele|5|m7|1.3.1.3|E-shape · 1fr
ukulele|5|m7|10.8.8.6|G-shape alt · 10fr
ukulele|5|maj7|10.9.8.7|G-shape alt · 10fr
ukulele|5|sus2|10.7.8.8|G-shape alt · 10fr
ukulele|5|sus2|0.0.1.3|Open
ukulele|5|sus2|5.5.3.3|F-shape · 5fr
ukulele|5|sus4|3.5.6.3|F-shape · 5fr
ukulele|5|m6|1.2.1.3|E-shape · 1fr
ukulele|5|m6|5.5.4.5|F-shape · 5fr
ukulele|5|m6|10.12.10.11|C-shape · 10fr
ukulele|5|m6|7.8.8.8|Alt · 8fr
ukulele|5|add9|0.0.1.0|Open
ukulele|5|add9|10.9.8.10|G-shape · 10fr
ukulele|5|add9|5.7.5.8|Alt · 8fr
ukulele|5|add9|2.5.3.3|F-shape · 5fr
ukulele|5|dim|10.8.7.8|G-shape · 10fr
ukulele|5|dim|1.5.1.2|F-shape · 5fr
ukulele|5|dim|4.8.4.8|Alt · 8fr
ukulele|5|dim|10.11.13.11|C-shape · 10fr
ukulele|5|dim7|10.11.10.11|C-shape · 10fr
ukulele|5|dim7|1.2.1.2|E-shape · 1fr
ukulele|5|dim7|4.5.4.5|F-shape · 5fr
ukulele|5|dim7|7.8.7.8|Alt · 8fr
ukulele|5|aug|10.9.9.8|G-shape · 10fr
ukulele|5|aug|2.1.1.0|Open
ukulele|5|aug|6.5.5.4|F-shape · 5fr
ukulele|5|aug|6.5.5.8|A-shape · 5fr
ukulele|5|7sus4|5.5.6.6|A-shape · 5fr
ukulele|5|7sus4|8.10.8.8|Alt · 8fr
ukulele|5|7sus4|10.10.8.6|G-shape · 10fr
ukulele|5|7sus4|3.3.1.3|E-shape · 1fr
ukulele|5|m7b5|10.11.11.11|C-shape · 10fr
ukulele|5|m7b5|1.3.1.2|E-shape · 1fr
ukulele|5|m7b5|4.5.4.6|F-shape · 5fr
ukulele|5|m7b5|8.8.7.8|Alt · 8fr
ukulele|6|5|x.6.9.9|A-shape · 6fr
ukulele|6|5|x.6.2.4|F-shape · 6fr
ukulele|6|5|x.x.2.4|E-shape · 2fr
ukulele|6|5|x.x.9.9|Alt · 9fr
ukulele|6|6|6.6.6.6|A-shape · 6fr
ukulele|6|6|3.3.2.4|E-shape · 2fr
ukulele|6|6|8.10.9.9|Alt · 9fr
ukulele|6|6|11.13.11.13|C-shape · 11fr
ukulele|6|7|6.6.6.7|A-shape · 6fr
ukulele|6|7|11.10.9.7|G-shape alt · 11fr
ukulele|6|9|1.4.2.1|E-shape · 2fr
ukulele|6|9|11.10.12.11|G-shape · 11fr
ukulele|6|9|9.8.6.9|Alt · 9fr
ukulele|6|9|3.6.4.7|F-shape · 6fr
ukulele|6|major|3.1.2.1|E-shape · 2fr
ukulele|6|major|6.6.6.4|F-shape · 6fr
ukulele|6|m|2.1.2.0|Open
ukulele|6|m|6.6.5.4|F-shape · 6fr
ukulele|6|m7|2.4.2.4|E-shape · 2fr
ukulele|6|m7|11.9.9.7|G-shape alt · 11fr
ukulele|6|maj7|11.10.9.8|G-shape alt · 11fr
ukulele|6|maj7|6.6.6.8|A-shape · 6fr
ukulele|6|sus2|11.8.9.9|G-shape alt · 11fr
ukulele|6|sus2|6.6.4.4|F-shape · 6fr
ukulele|6|sus2|1.1.2.4|E-shape · 2fr
ukulele|6|sus4|4.6.7.4|F-shape · 6fr
ukulele|6|sus4|6.6.7.9|A-shape · 6fr
ukulele|6|m6|2.3.2.4|E-shape · 2fr
ukulele|6|m6|6.6.5.6|F-shape · 6fr
ukulele|6|m6|8.9.9.9|Alt · 9fr
ukulele|6|m6|11.13.11.12|C-shape · 11fr
ukulele|6|add9|1.1.2.1|E-shape · 2fr
ukulele|6|add9|11.10.9.11|G-shape · 11fr
ukulele|6|add9|6.8.6.9|Alt · 9fr
ukulele|6|add9|3.6.4.4|F-shape · 6fr
ukulele|6|dim|2.0.2.0|Open
ukulele|6|dim|11.9.8.9|G-shape · 11fr
ukulele|6|dim|2.6.2.3|F-shape · 6fr
ukulele|6|dim|5.9.5.9|Alt · 9fr
ukulele|6|dim7|2.3.2.3|E-shape · 2fr
ukulele|6|dim7|5.6.5.6|F-shape · 6fr
ukulele|6|dim7|11.12.11.12|C-shape · 11fr
ukulele|6|dim7|8.9.8.9|Alt · 9fr
ukulele|6|aug|11.10.10.9|G-shape · 11fr
ukulele|6|aug|3.2.2.1|E-shape · 2fr
ukulele|6|aug|7.6.6.5|F-shape · 6fr
ukulele|6|aug|7.6.6.9|A-shape · 6fr
ukulele|6|7sus4|6.6.7.7|A-shape · 6fr
ukulele|6|7sus4|9.11.9.9|Alt · 9fr
ukulele|6|7sus4|11.11.9.7|G-shape · 11fr
ukulele|6|7sus4|4.4.2.4|E-shape · 2fr
ukulele|6|m7b5|2.4.2.3|E-shape · 2fr
ukulele|6|m7b5|5.6.5.7|F-shape · 6fr
ukulele|6|m7b5|11.12.12.12|C-shape · 11fr
ukulele|6|m7b5|9.9.8.9|Alt · 9fr
ukulele|7|5|0.2.3.x|Open
ukulele|7|5|x.7.10.10|A-shape · 7fr
ukulele|7|5|x.7.3.5|F-shape · 7fr
ukulele|7|5|x.x.3.5|E-shape · 3fr
ukulele|7|6|0.2.0.2|Open
ukulele|7|6|7.7.7.7|A-shape · 7fr
ukulele|7|6|4.4.3.5|E-shape · 3fr
ukulele|7|6|9.11.10.10|Alt · 10fr
ukulele|7|7|7.7.7.8|A-shape · 7fr
ukulele|7|7|4.5.3.5|E-shape · 3fr
ukulele|7|9|2.5.3.2|E-shape · 3fr
ukulele|7|9|10.9.7.10|Alt · 10fr
ukulele|7|9|4.7.5.8|F-shape · 7fr
ukulele|7|9|12.11.13.12|G-shape · 12fr
ukulele|7|major|4.2.3.2|E-shape · 3fr
ukulele|7|major|7.7.7.5|F-shape · 7fr
ukulele|7|m|3.2.3.1|E-shape · 3fr
ukulele|7|m|7.7.6.5|F-shape · 7fr
ukulele|7|m7|3.5.3.5|E-shape · 3fr
ukulele|7|m7|7.7.6.8|F-shape · 7fr
ukulele|7|maj7|7.7.7.9|A-shape · 7fr
ukulele|7|maj7|4.6.3.5|E-shape · 3fr
ukulele|7|sus2|2.2.3.0|Open alt
ukulele|7|sus2|7.7.5.5|F-shape · 7fr
ukulele|7|sus2|12.9.10.10|G-shape · 12fr
ukulele|7|sus4|5.7.8.5|F-shape · 7fr
ukulele|7|sus4|7.7.8.10|A-shape · 7fr
ukulele|7|m6|0.2.0.1|Open
ukulele|7|m6|3.4.3.5|E-shape · 3fr
ukulele|7|m6|7.7.6.7|F-shape · 7fr
ukulele|7|m6|9.10.10.10|Alt · 10fr
ukulele|7|add9|2.2.3.2|E-shape · 3fr
ukulele|7|add9|12.11.10.12|G-shape · 12fr
ukulele|7|add9|7.9.7.10|Alt · 10fr
ukulele|7|add9|4.7.5.5|F-shape · 7fr
ukulele|7|dim|0.1.3.1|Open
ukulele|7|dim|3.1.3.1|E-shape · 3fr
ukulele|7|dim|3.7.3.4|F-shape · 7fr
ukulele|7|dim|12.10.9.10|G-shape · 12fr
ukulele|7|dim7|0.1.0.1|Open
ukulele|7|dim7|3.4.3.4|E-shape · 3fr
ukulele|7|dim7|6.7.6.7|F-shape · 7fr
ukulele|7|dim7|9.10.9.10|Alt · 10fr
ukulele|7|aug|0.3.3.2|Open
ukulele|7|aug|4.3.3.2|E-shape · 3fr
ukulele|7|aug|12.11.11.10|G-shape · 12fr
ukulele|7|aug|8.7.7.6|F-shape · 7fr
ukulele|7|7sus4|0.2.1.3|Open
ukulele|7|7sus4|7.7.8.8|A-shape · 7fr
ukulele|7|7sus4|5.5.3.5|E-shape · 3fr
ukulele|7|7sus4|10.12.10.10|Alt · 10fr
ukulele|7|m7b5|0.1.1.1|Open
ukulele|7|m7b5|3.5.3.4|E-shape · 3fr
ukulele|7|m7b5|6.7.6.8|F-shape · 7fr
ukulele|7|m7b5|10.10.9.10|Alt · 10fr
ukulele|8|5|1.3.4.x|C-shape · 1fr
ukulele|8|5|x.8.11.11|A-shape · 8fr
ukulele|8|5|x.8.4.6|F-shape · 8fr
ukulele|8|5|x.x.4.6|E-shape · 4fr
ukulele|8|6|1.3.1.3|C-shape · 1fr
ukulele|8|6|8.8.8.8|A-shape · 8fr
ukulele|8|6|5.5.4.6|E-shape · 4fr
ukulele|8|6|10.8.8.6|F-shape · 8fr
ukulele|8|7|8.8.8.9|A-shape · 8fr
ukulele|8|7|5.6.4.6|E-shape · 4fr
ukulele|8|9|1.0.2.1|Open
ukulele|8|9|3.6.4.3|E-shape · 4fr
ukulele|8|9|11.10.8.11|Alt · 11fr
ukulele|8|9|5.8.6.9|F-shape · 8fr
ukulele|8|major|5.3.4.3|E-shape · 4fr
ukulele|8|major|8.8.8.6|F-shape · 8fr
ukulele|8|m|4.3.4.2|E-shape · 4fr
ukulele|8|m|8.8.7.6|F-shape · 8fr
ukulele|8|m7|4.6.4.6|E-shape · 4fr
ukulele|8|m7|8.8.7.9|F-shape · 8fr
ukulele|8|maj7|0.3.4.3|Open
ukulele|8|maj7|8.8.8.10|A-shape · 8fr
ukulele|8|sus2|8.8.6.6|F-shape · 8fr
ukulele|8|sus2|3.3.4.6|E-shape · 4fr
ukulele|8|sus2|8.10.11.11|Alt · 11fr
ukulele|8|sus4|6.8.9.6|F-shape · 8fr
ukulele|8|sus4|8.8.9.11|A-shape · 8fr
ukulele|8|m6|1.3.1.2|C-shape · 1fr
ukulele|8|m6|4.5.4.6|E-shape · 4fr
ukulele|8|m6|8.8.7.8|F-shape · 8fr
ukulele|8|m6|10.11.11.11|Alt · 11fr
ukulele|8|add9|3.3.4.3|E-shape · 4fr
ukulele|8|add9|8.10.8.11|Alt · 11fr
ukulele|8|add9|5.8.6.6|F-shape · 8fr
ukulele|8|add9|13.12.11.13|G-shape · 13fr
ukulele|8|dim|1.2.4.2|C-shape · 1fr
ukulele|8|dim|4.2.4.2|E-shape · 4fr
ukulele|8|dim|4.8.4.5|F-shape · 8fr
ukulele|8|dim|7.11.7.11|Alt · 11fr
ukulele|8|dim7|1.2.1.2|C-shape · 1fr
ukulele|8|dim7|4.5.4.5|E-shape · 4fr
ukulele|8|dim7|7.8.7.8|F-shape · 8fr
ukulele|8|dim7|10.11.10.11|Alt · 11fr
ukulele|8|aug|1.0.0.3|Open
ukulele|8|aug|1.4.4.3|C-shape · 1fr
ukulele|8|aug|5.4.4.3|E-shape · 4fr
ukulele|8|aug|9.8.8.7|F-shape · 8fr
ukulele|8|7sus4|1.3.2.4|C-shape · 1fr
ukulele|8|7sus4|8.8.9.9|A-shape · 8fr
ukulele|8|7sus4|6.6.4.6|E-shape · 4fr
ukulele|8|7sus4|11.13.11.11|Alt · 11fr
ukulele|8|m7b5|1.2.2.2|C-shape · 1fr
ukulele|8|m7b5|4.6.4.5|E-shape · 4fr
ukulele|8|m7b5|7.8.7.9|F-shape · 8fr
ukulele|8|m7b5|11.11.10.11|Alt · 11fr
ukulele|9|5|2.4.0.x|Open
ukulele|9|5|2.4.5.x|C-shape · 2fr
ukulele|9|5|x.4.0.0|Open alt
ukulele|9|5|x.9.5.7|F-shape · 9fr
ukulele|9|6|2.4.2.4|C-shape · 2fr
ukulele|9|6|9.9.9.9|A-shape · 9fr
ukulele|9|6|6.6.5.7|E-shape · 5fr
ukulele|9|6|11.9.9.7|F-shape · 9fr
ukulele|9|7|9.9.9.10|A-shape · 9fr
ukulele|9|7|6.7.5.7|E-shape · 5fr
ukulele|9|9|2.1.3.2|G-shape · 2fr
ukulele|9|9|4.1.3.0|Open
ukulele|9|9|4.7.5.4|E-shape · 5fr
ukulele|9|9|6.9.7.10|F-shape · 9fr
ukulele|9|major|6.4.5.4|E-shape · 5fr
ukulele|9|major|9.9.9.7|F-shape · 9fr
ukulele|9|m|5.4.5.3|E-shape · 5fr
ukulele|9|m|9.9.8.7|F-shape · 9fr
ukulele|9|m7|5.7.5.7|E-shape · 5fr
ukulele|9|m7|9.9.8.10|F-shape · 9fr
ukulele|9|maj7|9.9.9.11|A-shape · 9fr
ukulele|9|maj7|6.8.5.7|E-shape · 5fr
ukulele|9|sus2|2.4.0.2|Open
ukulele|9|sus2|4.4.0.0|Open alt
ukulele|9|sus2|9.9.7.7|F-shape · 9fr
ukulele|9|sus4|7.9.10.7|F-shape · 9fr
ukulele|9|sus4|7.4.5.5|E-shape · 5fr
ukulele|9|m6|2.4.2.3|C-shape · 2fr
ukulele|9|m6|5.6.5.7|E-shape · 5fr
ukulele|9|m6|9.9.8.9|F-shape · 9fr
ukulele|9|m6|11.12.12.12|Alt · 12fr
ukulele|9|add9|2.1.0.2|Open
ukulele|9|add9|4.4.5.4|E-shape · 5fr
ukulele|9|add9|4.1.0.0|Open alt
ukulele|9|add9|6.9.7.7|F-shape · 9fr
ukulele|9|dim|2.3.5.3|C-shape · 2fr
ukulele|9|dim|5.3.5.3|E-shape · 5fr
ukulele|9|dim|5.9.5.6|F-shape · 9fr
ukulele|9|dim|8.12.8.12|Alt · 12fr
ukulele|9|dim7|2.3.2.3|C-shape · 2fr
ukulele|9|dim7|5.6.5.6|E-shape · 5fr
ukulele|9|dim7|8.9.8.9|F-shape · 9fr
ukulele|9|dim7|11.12.11.12|Alt · 12fr
ukulele|9|aug|2.1.1.0|Open
ukulele|9|aug|2.5.5.4|C-shape · 2fr
ukulele|9|aug|6.5.5.4|E-shape · 5fr
ukulele|9|aug|10.9.9.8|F-shape · 9fr
ukulele|9|7sus4|0.2.0.0|Open
ukulele|9|7sus4|2.4.3.5|C-shape · 2fr
ukulele|9|7sus4|9.9.10.10|A-shape · 9fr
ukulele|9|7sus4|7.7.5.7|E-shape · 5fr
ukulele|9|m7b5|2.3.3.3|C-shape · 2fr
ukulele|9|m7b5|5.7.5.6|E-shape · 5fr
ukulele|9|m7b5|8.9.8.10|F-shape · 9fr
ukulele|9|m7b5|12.12.11.12|Alt · 12fr
ukulele|10|5|3.5.6.x|C-shape · 3fr
ukulele|10|5|3.5.1.x|G-shape · 3fr
ukulele|10|5|x.10.6.8|F-shape · 10fr
ukulele|10|5|x.x.6.8|E-shape · 6fr
ukulele|10|6|3.5.3.5|C-shape · 3fr
ukulele|10|6|10.10.10.10|A-shape · 10fr
ukulele|10|6|0.2.1.1|Open
ukulele|10|6|7.7.6.8|E-shape · 6fr
ukulele|10|7|10.10.10.11|A-shape · 10fr
ukulele|10|7|7.8.6.8|E-shape · 6fr
ukulele|10|9|3.2.4.3|G-shape · 3fr
ukulele|10|9|5.8.6.5|E-shape · 6fr
ukulele|10|9|5.2.4.1|Alt · 1fr
ukulele|10|9|7.10.8.11|F-shape · 10fr
ukulele|10|major|7.5.6.5|E-shape · 6fr
ukulele|10|major|10.10.10.8|F-shape · 10fr
ukulele|10|m|6.5.6.4|E-shape · 6fr
ukulele|10|m|10.10.9.8|F-shape · 10fr
ukulele|10|m7|6.8.6.8|E-shape · 6fr
ukulele|10|m7|10.10.9.11|F-shape · 10fr
ukulele|10|maj7|3.2.1.0|Open
ukulele|10|maj7|7.9.6.8|E-shape · 6fr
ukulele|10|sus2|3.0.1.1|Open
ukulele|10|sus2|10.10.8.8|F-shape · 10fr
ukulele|10|sus2|5.5.6.8|E-shape · 6fr
ukulele|10|sus4|8.10.11.8|F-shape · 10fr
ukulele|10|sus4|8.5.6.6|E-shape · 6fr
ukulele|10|m6|3.5.3.4|C-shape · 3fr
ukulele|10|m6|0.1.1.1|Open
ukulele|10|m6|6.7.6.8|E-shape · 6fr
ukulele|10|m6|10.10.9.10|F-shape · 10fr
ukulele|10|add9|3.2.1.3|G-shape · 3fr
ukulele|10|add9|5.5.6.5|E-shape · 6fr
ukulele|10|add9|5.2.1.1|Alt · 1fr
ukulele|10|add9|7.10.8.8|F-shape · 10fr
ukulele|10|dim|3.4.0.4|Open
ukulele|10|dim|3.4.6.4|C-shape · 3fr
ukulele|10|dim|6.4.6.4|E-shape · 6fr
ukulele|10|dim|6.10.6.7|F-shape · 10fr
ukulele|10|dim7|3.4.3.4|C-shape · 3fr
ukulele|10|dim7|0.1.0.1|Open
ukulele|10|dim7|6.7.6.7|E-shape · 6fr
ukulele|10|dim7|9.10.9.10|F-shape · 10fr
ukulele|10|aug|3.2.2.1|G-shape · 3fr
ukulele|10|aug|3.6.6.5|C-shape · 3fr
ukulele|10|aug|7.6.6.5|E-shape · 6fr
ukulele|10|aug|11.10.10.9|F-shape · 10fr
ukulele|10|7sus4|3.5.4.6|C-shape · 3fr
ukulele|10|7sus4|10.10.11.11|A-shape · 10fr
ukulele|10|7sus4|1.3.1.1|Alt · 1fr
ukulele|10|7sus4|8.8.6.8|E-shape · 6fr
ukulele|10|m7b5|3.4.4.4|C-shape · 3fr
ukulele|10|m7b5|1.1.0.1|Open
ukulele|10|m7b5|6.8.6.7|E-shape · 6fr
ukulele|10|m7b5|9.10.9.11|F-shape · 10fr
ukulele|11|5|4.6.7.x|C-shape · 4fr
ukulele|11|5|4.6.2.x|G-shape · 4fr
ukulele|11|5|x.11.7.9|F-shape · 11fr
ukulele|11|5|x.x.7.9|E-shape · 7fr
ukulele|11|6|4.6.4.6|C-shape · 4fr
ukulele|11|6|11.11.11.11|A-shape · 11fr
ukulele|11|6|1.3.2.2|Alt · 2fr
ukulele|11|6|8.8.7.9|E-shape · 7fr
ukulele|11|7|4.3.2.0|Open
ukulele|11|7|8.9.7.9|E-shape · 7fr
ukulele|11|9|4.3.5.4|G-shape · 4fr
ukulele|11|9|6.9.7.6|E-shape · 7fr
ukulele|11|9|6.3.5.2|Alt · 2fr
ukulele|11|9|8.11.9.12|F-shape · 11fr
ukulele|11|major|8.6.7.6|E-shape · 7fr
ukulele|11|major|11.11.11.9|F-shape · 11fr
ukulele|11|m|7.6.7.5|E-shape · 7fr
ukulele|11|m|11.11.10.9|F-shape · 11fr
ukulele|11|m7|4.2.2.0|Open
ukulele|11|m7|7.9.7.9|E-shape · 7fr
ukulele|11|maj7|4.3.2.1|G-shape alt · 4fr
ukulele|11|maj7|8.10.7.9|E-shape · 7fr
ukulele|11|sus2|4.1.2.2|G-shape alt · 4fr
ukulele|11|sus2|11.11.9.9|F-shape · 11fr
ukulele|11|sus2|6.6.7.9|E-shape · 7fr
ukulele|11|sus4|9.6.7.7|E-shape · 7fr
ukulele|11|sus4|11.11.7.7|F-shape · 11fr
ukulele|11|m6|4.6.4.5|C-shape · 4fr
ukulele|11|m6|1.2.2.2|Alt · 2fr
ukulele|11|m6|7.8.7.9|E-shape · 7fr
ukulele|11|m6|11.11.10.11|F-shape · 11fr
ukulele|11|add9|4.3.2.4|G-shape · 4fr
ukulele|11|add9|6.6.7.6|E-shape · 7fr
ukulele|11|add9|6.3.2.2|Alt · 2fr
ukulele|11|add9|8.11.9.9|F-shape · 11fr
ukulele|11|dim|4.2.1.2|G-shape · 4fr
ukulele|11|dim|4.5.7.5|C-shape · 4fr
ukulele|11|dim|7.5.7.5|E-shape · 7fr
ukulele|11|dim|7.11.7.8|F-shape · 11fr
ukulele|11|dim7|4.5.4.5|C-shape · 4fr
ukulele|11|dim7|1.2.1.2|Alt · 2fr
ukulele|11|dim7|7.8.7.8|E-shape · 7fr
ukulele|11|dim7|10.11.10.11|F-shape · 11fr
ukulele|11|aug|4.3.3.2|G-shape · 4fr
ukulele|11|aug|0.3.3.2|Open
ukulele|11|aug|4.7.7.6|C-shape · 4fr
ukulele|11|aug|8.7.7.6|E-shape · 7fr
ukulele|11|7sus4|4.4.2.0|Open
ukulele|11|7sus4|4.6.5.7|C-shape · 4fr
ukulele|11|7sus4|2.4.2.2|Alt · 2fr
ukulele|11|7sus4|9.9.7.9|E-shape · 7fr
ukulele|11|m7b5|4.5.5.5|C-shape · 4fr
ukulele|11|m7b5|4.2.1.0|Open
ukulele|11|m7b5|2.2.1.2|Alt · 2fr
ukulele|11|m7b5|7.9.7.8|E-shape · 7fr
baritone|0|5|x.5.8.8|G-shape · 5fr
baritone|0|5|x.5.1.3|C-shape · 5fr
baritone|0|5|x.0.1.3|Open
baritone|0|5|x.x.8.8|Alt · 8fr
baritone|0|6|5.5.5.5|G-shape · 5fr
baritone|0|6|10.12.10.12|E-shape · 10fr
baritone|0|6|2.2.1.3|B-shape · 1fr
baritone|0|6|7.9.8.8|Alt · 8fr
baritone|0|7|5.5.5.6|G-shape · 5fr
baritone|0|9|10.9.11.10|D-shape · 10fr
baritone|0|9|0.3.1.0|Open
baritone|0|9|8.7.5.8|Alt · 8fr
baritone|0|9|2.5.3.6|C-shape · 5fr
baritone|0|major|5.5.5.3|C-shape · 5fr
baritone|0|m|1.0.1.3|Open
baritone|0|m|5.5.4.3|C-shape · 5fr
baritone|0|m7|1.3.1.3|B-shape · 1fr
baritone|0|m7|10.8.8.6|D-shape alt · 10fr
baritone|0|maj7|10.9.8.7|D-shape alt · 10fr
baritone|0|maj7|5.5.5.7|G-shape · 5fr
baritone|0|sus2|10.7.8.8|D-shape alt · 10fr
baritone|0|sus2|0.0.1.3|Open
baritone|0|sus2|5.5.3.3|C-shape · 5fr
baritone|0|sus4|3.0.1.1|Open
baritone|0|sus4|3.5.6.3|C-shape · 5fr
baritone|0|m6|1.2.1.3|B-shape · 1fr
baritone|0|m6|5.5.4.5|C-shape · 5fr
baritone|0|m6|10.12.10.11|E-shape · 10fr
baritone|0|m6|7.8.8.8|Alt · 8fr
baritone|0|add9|0.0.1.0|Open
baritone|0|add9|10.9.8.10|D-shape · 10fr
baritone|0|add9|5.7.5.8|Alt · 8fr
baritone|0|add9|2.5.3.3|C-shape · 5fr
baritone|0|dim|10.8.7.8|D-shape · 10fr
baritone|0|dim|1.5.1.2|C-shape · 5fr
baritone|0|dim|4.8.4.8|Alt · 8fr
baritone|0|dim|10.11.13.11|E-shape · 10fr
baritone|0|dim7|10.11.10.11|E-shape · 10fr
baritone|0|dim7|1.2.1.2|B-shape · 1fr
baritone|0|dim7|4.5.4.5|C-shape · 5fr
baritone|0|dim7|7.8.7.8|Alt · 8fr
baritone|0|aug|10.9.9.8|D-shape · 10fr
baritone|0|aug|2.1.1.0|Open
baritone|0|aug|6.5.5.4|C-shape · 5fr
baritone|0|aug|6.5.5.8|G-shape · 5fr
baritone|0|7sus4|5.5.6.6|G-shape · 5fr
baritone|0|7sus4|8.10.8.8|Alt · 8fr
baritone|0|7sus4|10.10.8.6|D-shape · 10fr
baritone|0|7sus4|3.3.1.3|B-shape · 1fr
baritone|0|m7b5|10.11.11.11|E-shape · 10fr
baritone|0|m7b5|1.3.1.2|B-shape · 1fr
baritone|0|m7b5|4.5.4.6|C-shape · 5fr
baritone|0|m7b5|8.8.7.8|Alt · 8fr
baritone|1|5|x.6.9.9|G-shape · 6fr
baritone|1|5|x.6.2.4|C-shape · 6fr
baritone|1|5|x.x.2.4|B-shape · 2fr
baritone|1|5|x.x.9.9|Alt · 9fr
baritone|1|6|6.6.6.6|G-shape · 6fr
baritone|1|6|3.3.2.4|B-shape · 2fr
baritone|1|6|8.10.9.9|Alt · 9fr
baritone|1|6|11.13.11.13|E-shape · 11fr
baritone|1|7|6.6.6.7|G-shape · 6fr
baritone|1|7|11.10.9.7|D-shape alt · 11fr
baritone|1|9|1.4.2.1|B-shape · 2fr
baritone|1|9|11.10.12.11|D-shape · 11fr
baritone|1|9|9.8.6.9|Alt · 9fr
baritone|1|9|3.6.4.7|C-shape · 6fr
baritone|1|major|3.1.2.1|B-shape · 2fr
baritone|1|major|6.6.6.4|C-shape · 6fr
baritone|1|m|2.1.2.0|Open
baritone|1|m|6.6.5.4|C-shape · 6fr
baritone|1|m7|2.4.2.4|B-shape · 2fr
baritone|1|m7|11.9.9.7|D-shape alt · 11fr
baritone|1|maj7|11.10.9.8|D-shape alt · 11fr
baritone|1|maj7|6.6.6.8|G-shape · 6fr
baritone|1|sus2|11.8.9.9|D-shape alt · 11fr
baritone|1|sus2|6.6.4.4|C-shape · 6fr
baritone|1|sus2|1.1.2.4|B-shape · 2fr
baritone|1|sus4|4.6.7.4|C-shape · 6fr
baritone|1|sus4|6.6.7.9|G-shape · 6fr
baritone|1|m6|2.3.2.4|B-shape · 2fr
baritone|1|m6|6.6.5.6|C-shape · 6fr
baritone|1|m6|8.9.9.9|Alt · 9fr
baritone|1|m6|11.13.11.12|E-shape · 11fr
baritone|1|add9|1.1.2.1|B-shape · 2fr
baritone|1|add9|11.10.9.11|D-shape · 11fr
baritone|1|add9|6.8.6.9|Alt · 9fr
baritone|1|add9|3.6.4.4|C-shape · 6fr
baritone|1|dim|2.0.2.0|Open
baritone|1|dim|11.9.8.9|D-shape · 11fr
baritone|1|dim|2.6.2.3|C-shape · 6fr
baritone|1|dim|5.9.5.9|Alt · 9fr
baritone|1|dim7|2.3.2.3|B-shape · 2fr
baritone|1|dim7|5.6.5.6|C-shape · 6fr
baritone|1|dim7|11.12.11.12|E-shape · 11fr
baritone|1|dim7|8.9.8.9|Alt · 9fr
baritone|1|aug|11.10.10.9|D-shape · 11fr
baritone|1|aug|3.2.2.1|B-shape · 2fr
baritone|1|aug|7.6.6.5|C-shape · 6fr
baritone|1|aug|7.6.6.9|G-shape · 6fr
baritone|1|7sus4|6.6.7.7|G-shape · 6fr
baritone|1|7sus4|9.11.9.9|Alt · 9fr
baritone|1|7sus4|11.11.9.7|D-shape · 11fr
baritone|1|7sus4|4.4.2.4|B-shape · 2fr
baritone|1|m7b5|2.4.2.3|B-shape · 2fr
baritone|1|m7b5|5.6.5.7|C-shape · 6fr
baritone|1|m7b5|11.12.12.12|E-shape · 11fr
baritone|1|m7b5|9.9.8.9|Alt · 9fr
baritone|2|5|0.2.3.x|Open
baritone|2|5|x.7.10.10|G-shape · 7fr
baritone|2|5|x.7.3.5|C-shape · 7fr
baritone|2|5|x.x.3.5|B-shape · 3fr
baritone|2|6|0.2.0.2|Open
baritone|2|6|7.7.7.7|G-shape · 7fr
baritone|2|6|4.4.3.5|B-shape · 3fr
baritone|2|6|9.11.10.10|Alt · 10fr
baritone|2|7|7.7.7.8|G-shape · 7fr
baritone|2|7|4.5.3.5|B-shape · 3fr
baritone|2|9|2.5.3.2|B-shape · 3fr
baritone|2|9|10.9.7.10|Alt · 10fr
baritone|2|9|4.7.5.8|C-shape · 7fr
baritone|2|9|12.11.13.12|D-shape · 12fr
baritone|2|major|4.2.3.2|B-shape · 3fr
baritone|2|major|7.7.7.5|C-shape · 7fr
baritone|2|m|3.2.3.1|B-shape · 3fr
baritone|2|m|7.7.6.5|C-shape · 7fr
baritone|2|m7|3.5.3.5|B-shape · 3fr
baritone|2|m7|7.7.6.8|C-shape · 7fr
baritone|2|maj7|7.7.7.9|G-shape · 7fr
baritone|2|maj7|4.6.3.5|B-shape · 3fr
baritone|2|sus2|2.2.3.0|Open alt
baritone|2|sus2|7.7.5.5|C-shape · 7fr
baritone|2|sus2|12.9.10.10|D-shape · 12fr
baritone|2|sus4|5.7.8.5|C-shape · 7fr
baritone|2|sus4|7.7.8.10|G-shape · 7fr
baritone|2|m6|0.2.0.1|Open
baritone|2|m6|3.4.3.5|B-shape · 3fr
baritone|2|m6|7.7.6.7|C-shape · 7fr
baritone|2|m6|9.10.10.10|Alt · 10fr
baritone|2|add9|2.2.3.2|B-shape · 3fr
baritone|2|add9|12.11.10.12|D-shape · 12fr
baritone|2|add9|7.9.7.10|Alt · 10fr
baritone|2|add9|4.7.5.5|C-shape · 7fr
baritone|2|dim|0.1.3.1|Open
baritone|2|dim|3.1.3.1|B-shape · 3fr
baritone|2|dim|3.7.3.4|C-shape · 7fr
baritone|2|dim|12.10.9.10|D-shape · 12fr
baritone|2|dim7|0.1.0.1|Open
baritone|2|dim7|3.4.3.4|B-shape · 3fr
baritone|2|dim7|6.7.6.7|C-shape · 7fr
baritone|2|dim7|9.10.9.10|Alt · 10fr
baritone|2|aug|0.3.3.2|Open
baritone|2|aug|4.3.3.2|B-shape · 3fr
baritone|2|aug|12.11.11.10|D-shape · 12fr
baritone|2|aug|8.7.7.6|C-shape · 7fr
baritone|2|7sus4|0.2.1.3|Open
baritone|2|7sus4|7.7.8.8|G-shape · 7fr
baritone|2|7sus4|5.5.3.5|B-shape · 3fr
baritone|2|7sus4|10.12.10.10|Alt · 10fr
baritone|2|m7b5|0.1.1.1|Open
baritone|2|m7b5|3.5.3.4|B-shape · 3fr
baritone|2|m7b5|6.7.6.8|C-shape · 7fr
baritone|2|m7b5|10.10.9.10|Alt · 10fr
baritone|3|5|1.3.4.x|E-shape · 1fr
baritone|3|5|x.8.11.11|G-shape · 8fr
baritone|3|5|x.8.4.6|C-shape · 8fr
baritone|3|5|x.x.4.6|B-shape · 4fr
baritone|3|6|1.3.1.3|E-shape · 1fr
baritone|3|6|8.8.8.8|G-shape · 8fr
baritone|3|6|5.5.4.6|B-shape · 4fr
baritone|3|6|10.8.8.6|C-shape · 8fr
baritone|3|7|8.8.8.9|G-shape · 8fr
baritone|3|7|5.6.4.6|B-shape · 4fr
baritone|3|9|1.0.2.1|Open
baritone|3|9|3.6.4.3|B-shape · 4fr
baritone|3|9|11.10.8.11|Alt · 11fr
baritone|3|9|5.8.6.9|C-shape · 8fr
baritone|3|major|5.3.4.3|B-shape · 4fr
baritone|3|major|8.8.8.6|C-shape · 8fr
baritone|3|m|4.3.4.2|B-shape · 4fr
baritone|3|m|8.8.7.6|C-shape · 8fr
baritone|3|m7|4.6.4.6|B-shape · 4fr
baritone|3|m7|8.8.7.9|C-shape · 8fr
baritone|3|maj7|0.3.4.3|Open
baritone|3|maj7|8.8.8.10|G-shape · 8fr
baritone|3|sus2|8.8.6.6|C-shape · 8fr
baritone|3|sus2|3.3.4.6|B-shape · 4fr
baritone|3|sus2|8.10.11.11|Alt · 11fr
baritone|3|sus4|6.8.9.6|C-shape · 8fr
baritone|3|sus4|8.8.9.11|G-shape · 8fr
baritone|3|m6|1.3.1.2|E-shape · 1fr
baritone|3|m6|4.5.4.6|B-shape · 4fr
baritone|3|m6|8.8.7.8|C-shape · 8fr
baritone|3|m6|10.11.11.11|Alt · 11fr
baritone|3|add9|3.3.4.3|B-shape · 4fr
baritone|3|add9|8.10.8.11|Alt · 11fr
baritone|3|add9|5.8.6.6|C-shape · 8fr
baritone|3|add9|13.12.11.13|D-shape · 13fr
baritone|3|dim|1.2.4.2|E-shape · 1fr
baritone|3|dim|4.2.4.2|B-shape · 4fr
baritone|3|dim|4.8.4.5|C-shape · 8fr
baritone|3|dim|7.11.7.11|Alt · 11fr
baritone|3|dim7|1.2.1.2|E-shape · 1fr
baritone|3|dim7|4.5.4.5|B-shape · 4fr
baritone|3|dim7|7.8.7.8|C-shape · 8fr
baritone|3|dim7|10.11.10.11|Alt · 11fr
baritone|3|aug|1.0.0.3|Open
baritone|3|aug|1.4.4.3|E-shape · 1fr
baritone|3|aug|5.4.4.3|B-shape · 4fr
baritone|3|aug|9.8.8.7|C-shape · 8fr
baritone|3|7sus4|1.3.2.4|E-shape · 1fr
baritone|3|7sus4|8.8.9.9|G-shape · 8fr
baritone|3|7sus4|6.6.4.6|B-shape · 4fr
baritone|3|7sus4|11.13.11.11|Alt · 11fr
baritone|3|m7b5|1.2.2.2|E-shape · 1fr
baritone|3|m7b5|4.6.4.5|B-shape · 4fr
baritone|3|m7b5|7.8.7.9|C-shape · 8fr
baritone|3|m7b5|11.11.10.11|Alt · 11fr
baritone|4|5|2.4.0.x|Open
baritone|4|5|2.4.5.x|E-shape · 2fr
baritone|4|5|x.4.0.0|Open alt
baritone|4|5|x.9.5.7|C-shape · 9fr
baritone|4|6|2.4.2.4|E-shape · 2fr
baritone|4|6|9.9.9.9|G-shape · 9fr
baritone|4|6|6.6.5.7|B-shape · 5fr
baritone|4|6|11.9.9.7|C-shape · 9fr
baritone|4|7|9.9.9.10|G-shape · 9fr
baritone|4|7|6.7.5.7|B-shape · 5fr
baritone|4|9|2.1.3.2|D-shape · 2fr
baritone|4|9|4.1.3.0|Open
baritone|4|9|4.7.5.4|B-shape · 5fr
baritone|4|9|6.9.7.10|C-shape · 9fr
baritone|4|major|6.4.5.4|B-shape · 5fr
baritone|4|major|9.9.9.7|C-shape · 9fr
baritone|4|m|5.4.5.3|B-shape · 5fr
baritone|4|m|9.9.8.7|C-shape · 9fr
baritone|4|m7|5.7.5.7|B-shape · 5fr
baritone|4|m7|9.9.8.10|C-shape · 9fr
baritone|4|maj7|9.9.9.11|G-shape · 9fr
baritone|4|maj7|6.8.5.7|B-shape · 5fr
baritone|4|sus2|2.4.0.2|Open
baritone|4|sus2|4.4.0.0|Open alt
baritone|4|sus2|9.9.7.7|C-shape · 9fr
baritone|4|sus4|7.9.10.7|C-shape · 9fr
baritone|4|sus4|7.4.5.5|B-shape · 5fr
baritone|4|m6|2.4.2.3|E-shape · 2fr
baritone|4|m6|5.6.5.7|B-shape · 5fr
baritone|4|m6|9.9.8.9|C-shape · 9fr
baritone|4|m6|11.12.12.12|Alt · 12fr
baritone|4|add9|2.1.0.2|Open
baritone|4|add9|4.4.5.4|B-shape · 5fr
baritone|4|add9|4.1.0.0|Open alt
baritone|4|add9|6.9.7.7|C-shape · 9fr
baritone|4|dim|2.3.5.3|E-shape · 2fr
baritone|4|dim|5.3.5.3|B-shape · 5fr
baritone|4|dim|5.9.5.6|C-shape · 9fr
baritone|4|dim|8.12.8.12|Alt · 12fr
baritone|4|dim7|2.3.2.3|E-shape · 2fr
baritone|4|dim7|5.6.5.6|B-shape · 5fr
baritone|4|dim7|8.9.8.9|C-shape · 9fr
baritone|4|dim7|11.12.11.12|Alt · 12fr
baritone|4|aug|2.1.1.0|Open
baritone|4|aug|2.5.5.4|E-shape · 2fr
baritone|4|aug|6.5.5.4|B-shape · 5fr
baritone|4|aug|10.9.9.8|C-shape · 9fr
baritone|4|7sus4|0.2.0.0|Open
baritone|4|7sus4|2.4.3.5|E-shape · 2fr
baritone|4|7sus4|9.9.10.10|G-shape · 9fr
baritone|4|7sus4|7.7.5.7|B-shape · 5fr
baritone|4|m7b5|2.3.3.3|E-shape · 2fr
baritone|4|m7b5|5.7.5.6|B-shape · 5fr
baritone|4|m7b5|8.9.8.10|C-shape · 9fr
baritone|4|m7b5|12.12.11.12|Alt · 12fr
baritone|5|5|3.5.6.x|E-shape · 3fr
baritone|5|5|3.5.1.x|D-shape · 3fr
baritone|5|5|x.10.6.8|C-shape · 10fr
baritone|5|5|x.x.6.8|B-shape · 6fr
baritone|5|6|3.5.3.5|E-shape · 3fr
baritone|5|6|10.10.10.10|G-shape · 10fr
baritone|5|6|0.2.1.1|Open
baritone|5|6|7.7.6.8|B-shape · 6fr
baritone|5|7|10.10.10.11|G-shape · 10fr
baritone|5|7|7.8.6.8|B-shape · 6fr
baritone|5|9|3.2.4.3|D-shape · 3fr
baritone|5|9|5.8.6.5|B-shape · 6fr
baritone|5|9|5.2.4.1|Alt · 1fr
baritone|5|9|7.10.8.11|C-shape · 10fr
baritone|5|major|7.5.6.5|B-shape · 6fr
baritone|5|major|10.10.10.8|C-shape · 10fr
baritone|5|m|6.5.6.4|B-shape · 6fr
baritone|5|m|10.10.9.8|C-shape · 10fr
baritone|5|m7|6.8.6.8|B-shape · 6fr
baritone|5|m7|10.10.9.11|C-shape · 10fr
baritone|5|maj7|3.2.1.0|Open
baritone|5|maj7|7.9.6.8|B-shape · 6fr
baritone|5|sus2|3.0.1.1|Open
baritone|5|sus2|10.10.8.8|C-shape · 10fr
baritone|5|sus2|5.5.6.8|B-shape · 6fr
baritone|5|sus4|8.10.11.8|C-shape · 10fr
baritone|5|sus4|8.5.6.6|B-shape · 6fr
baritone|5|m6|3.5.3.4|E-shape · 3fr
baritone|5|m6|0.1.1.1|Open
baritone|5|m6|6.7.6.8|B-shape · 6fr
baritone|5|m6|10.10.9.10|C-shape · 10fr
baritone|5|add9|3.2.1.3|D-shape · 3fr
baritone|5|add9|5.5.6.5|B-shape · 6fr
baritone|5|add9|5.2.1.1|Alt · 1fr
baritone|5|add9|7.10.8.8|C-shape · 10fr
baritone|5|dim|3.4.0.4|Open
baritone|5|dim|3.4.6.4|E-shape · 3fr
baritone|5|dim|6.4.6.4|B-shape · 6fr
baritone|5|dim|6.10.6.7|C-shape · 10fr
baritone|5|dim7|3.4.3.4|E-shape · 3fr
baritone|5|dim7|0.1.0.1|Open
baritone|5|dim7|6.7.6.7|B-shape · 6fr
baritone|5|dim7|9.10.9.10|C-shape · 10fr
baritone|5|aug|3.2.2.1|D-shape · 3fr
baritone|5|aug|3.6.6.5|E-shape · 3fr
baritone|5|aug|7.6.6.5|B-shape · 6fr
baritone|5|aug|11.10.10.9|C-shape · 10fr
baritone|5|7sus4|3.5.4.6|E-shape · 3fr
baritone|5|7sus4|10.10.11.11|G-shape · 10fr
baritone|5|7sus4|1.3.1.1|Alt · 1fr
baritone|5|7sus4|8.8.6.8|B-shape · 6fr
baritone|5|m7b5|3.4.4.4|E-shape · 3fr
baritone|5|m7b5|1.1.0.1|Open
baritone|5|m7b5|6.8.6.7|B-shape · 6fr
baritone|5|m7b5|9.10.9.11|C-shape · 10fr
baritone|6|5|4.6.7.x|E-shape · 4fr
baritone|6|5|4.6.2.x|D-shape · 4fr
baritone|6|5|x.11.7.9|C-shape · 11fr
baritone|6|5|x.x.7.9|B-shape · 7fr
baritone|6|6|4.6.4.6|E-shape · 4fr
baritone|6|6|11.11.11.11|G-shape · 11fr
baritone|6|6|1.3.2.2|Alt · 2fr
baritone|6|6|8.8.7.9|B-shape · 7fr
baritone|6|7|4.3.2.0|Open
baritone|6|7|8.9.7.9|B-shape · 7fr
baritone|6|9|4.3.5.4|D-shape · 4fr
baritone|6|9|6.9.7.6|B-shape · 7fr
baritone|6|9|6.3.5.2|Alt · 2fr
baritone|6|9|8.11.9.12|C-shape · 11fr
baritone|6|major|8.6.7.6|B-shape · 7fr
baritone|6|major|11.11.11.9|C-shape · 11fr
baritone|6|m|7.6.7.5|B-shape · 7fr
baritone|6|m|11.11.10.9|C-shape · 11fr
baritone|6|m7|4.2.2.0|Open
baritone|6|m7|7.9.7.9|B-shape · 7fr
baritone|6|maj7|4.3.2.1|D-shape alt · 4fr
baritone|6|maj7|8.10.7.9|B-shape · 7fr
baritone|6|sus2|4.1.2.2|D-shape alt · 4fr
baritone|6|sus2|11.11.9.9|C-shape · 11fr
baritone|6|sus2|6.6.7.9|B-shape · 7fr
baritone|6|sus4|9.6.7.7|B-shape · 7fr
baritone|6|sus4|11.11.7.7|C-shape · 11fr
baritone|6|m6|4.6.4.5|E-shape · 4fr
baritone|6|m6|1.2.2.2|Alt · 2fr
baritone|6|m6|7.8.7.9|B-shape · 7fr
baritone|6|m6|11.11.10.11|C-shape · 11fr
baritone|6|add9|4.3.2.4|D-shape · 4fr
baritone|6|add9|6.6.7.6|B-shape · 7fr
baritone|6|add9|6.3.2.2|Alt · 2fr
baritone|6|add9|8.11.9.9|C-shape · 11fr
baritone|6|dim|4.2.1.2|D-shape · 4fr
baritone|6|dim|4.5.7.5|E-shape · 4fr
baritone|6|dim|7.5.7.5|B-shape · 7fr
baritone|6|dim|7.11.7.8|C-shape · 11fr
baritone|6|dim7|4.5.4.5|E-shape · 4fr
baritone|6|dim7|1.2.1.2|Alt · 2fr
baritone|6|dim7|7.8.7.8|B-shape · 7fr
baritone|6|dim7|10.11.10.11|C-shape · 11fr
baritone|6|aug|4.3.3.2|D-shape · 4fr
baritone|6|aug|0.3.3.2|Open
baritone|6|aug|4.7.7.6|E-shape · 4fr
baritone|6|aug|8.7.7.6|B-shape · 7fr
baritone|6|7sus4|4.4.2.0|Open
baritone|6|7sus4|4.6.5.7|E-shape · 4fr
baritone|6|7sus4|2.4.2.2|Alt · 2fr
baritone|6|7sus4|9.9.7.9|B-shape · 7fr
baritone|6|m7b5|4.5.5.5|E-shape · 4fr
baritone|6|m7b5|4.2.1.0|Open
baritone|6|m7b5|2.2.1.2|Alt · 2fr
baritone|6|m7b5|7.9.7.8|B-shape · 7fr
baritone|7|5|x.0.3.3|Open
baritone|7|5|5.7.8.x|E-shape · 5fr
baritone|7|5|5.7.3.x|D-shape · 5fr
baritone|7|5|x.x.8.10|B-shape · 8fr
baritone|7|6|5.7.5.7|E-shape · 5fr
baritone|7|6|0.0.0.0|Open
baritone|7|6|2.4.3.3|Alt · 3fr
baritone|7|6|9.9.8.10|B-shape · 8fr
baritone|7|7|5.4.3.1|D-shape alt · 5fr
baritone|7|9|5.4.6.5|D-shape · 5fr
baritone|7|9|3.2.0.3|Open
baritone|7|9|7.10.8.7|B-shape · 8fr
baritone|7|9|9.12.10.13|C-shape · 12fr
baritone|7|major|0.4.0.3|Open alt
baritone|7|m|0.3.3.3|Open
baritone|7|m|8.7.8.6|B-shape · 8fr
baritone|7|m7|5.3.3.1|D-shape alt · 5fr
baritone|7|m7|8.10.8.10|B-shape · 8fr
baritone|7|maj7|5.4.3.2|D-shape alt · 5fr
baritone|7|sus2|0.2.3.3|Open
baritone|7|sus2|5.2.3.3|D-shape alt · 5fr
baritone|7|sus2|7.7.8.10|B-shape · 8fr
baritone|7|sus4|10.7.8.8|B-shape · 8fr
baritone|7|m6|5.7.5.6|E-shape · 5fr
baritone|7|m6|2.3.3.3|Alt · 3fr
baritone|7|m6|8.9.8.10|B-shape · 8fr
baritone|7|m6|12.12.11.12|C-shape · 12fr
baritone|7|add9|5.4.3.5|D-shape · 5fr
baritone|7|add9|0.2.0.3|Open
baritone|7|add9|7.7.8.7|B-shape · 8fr
baritone|7|add9|9.12.10.10|C-shape · 12fr
baritone|7|dim|5.3.2.3|D-shape · 5fr
baritone|7|dim|5.6.8.6|E-shape · 5fr
baritone|7|dim|8.6.8.6|B-shape · 8fr
baritone|7|dim|x.3.2.3|Alt · 3fr
baritone|7|dim7|5.6.5.6|E-shape · 5fr
baritone|7|dim7|2.3.2.3|Alt · 3fr
baritone|7|dim7|8.9.8.9|B-shape · 8fr
baritone|7|dim7|11.12.11.12|C-shape · 12fr
baritone|7|aug|5.4.4.3|D-shape · 5fr
baritone|7|aug|5.8.8.7|E-shape · 5fr
baritone|7|aug|1.0.0.3|Open
baritone|7|aug|1.4.0.3|Open alt
baritone|7|7sus4|0.0.1.1|Open
baritone|7|7sus4|5.7.6.8|E-shape · 5fr
baritone|7|7sus4|3.5.3.3|Alt · 3fr
baritone|7|7sus4|5.5.3.1|D-shape · 5fr
baritone|7|m7b5|5.6.6.6|E-shape · 5fr
baritone|7|m7b5|3.3.2.3|Alt · 3fr
baritone|7|m7b5|5.3.2.1|D-shape · 5fr
baritone|7|m7b5|8.10.8.9|B-shape · 8fr
baritone|8|5|x.1.4.4|G-shape · 1fr
baritone|8|5|6.8.9.x|E-shape · 6fr
baritone|8|5|6.8.4.x|D-shape · 6fr
baritone|8|5|x.x.9.11|B-shape · 9fr
baritone|8|6|6.8.6.8|E-shape · 6fr
baritone|8|6|1.1.1.1|G-shape · 1fr
baritone|8|6|3.5.4.4|Alt · 4fr
baritone|8|6|10.10.9.11|B-shape · 9fr
baritone|8|7|1.1.1.2|G-shape · 1fr
baritone|8|7|6.5.4.2|D-shape alt · 6fr
baritone|8|9|6.5.7.6|D-shape · 6fr
baritone|8|9|8.11.9.8|B-shape · 9fr
baritone|8|9|4.3.1.4|Alt · 4fr
baritone|8|9|8.5.7.4|Alt 2 · 4fr
baritone|8|major|10.8.9.8|B-shape · 9fr
baritone|8|major|1.1.1.4|G-shape · 1fr
baritone|8|m|1.1.0.4|Open
baritone|8|m|1.4.0.4|Open alt
baritone|8|m7|1.1.0.2|Open
baritone|8|m7|6.4.4.2|D-shape alt · 6fr
baritone|8|maj7|6.5.4.3|D-shape alt · 6fr
baritone|8|maj7|1.1.1.3|G-shape · 1fr
baritone|8|sus2|6.3.4.4|D-shape alt · 6fr
baritone|8|sus2|8.8.9.11|B-shape · 9fr
baritone|8|sus2|1.3.4.4|Alt · 4fr
baritone|8|sus4|1.1.2.4|G-shape · 1fr
baritone|8|sus4|11.8.9.9|B-shape · 9fr
baritone|8|m6|6.8.6.7|E-shape · 6fr
baritone|8|m6|1.1.0.1|Open
baritone|8|m6|3.4.4.4|Alt · 4fr
baritone|8|m6|9.10.9.11|B-shape · 9fr
baritone|8|add9|6.5.4.6|D-shape · 6fr
baritone|8|add9|8.8.9.8|B-shape · 9fr
baritone|8|add9|1.3.1.4|Alt · 4fr
baritone|8|add9|10.13.11.11|C-shape · 13fr
baritone|8|dim|0.4.0.4|Open
baritone|8|dim|6.4.3.4|D-shape · 6fr
baritone|8|dim|6.7.9.7|E-shape · 6fr
baritone|8|dim|9.7.9.7|B-shape · 9fr
baritone|8|dim7|6.7.6.7|E-shape · 6fr
baritone|8|dim7|0.1.0.1|Open
baritone|8|dim7|3.4.3.4|Alt · 4fr
baritone|8|dim7|9.10.9.10|B-shape · 9fr
baritone|8|aug|6.5.5.4|D-shape · 6fr
baritone|8|aug|2.1.1.0|Open
baritone|8|aug|6.9.9.8|E-shape · 6fr
baritone|8|aug|2.1.1.4|G-shape · 1fr
baritone|8|7sus4|1.1.2.2|G-shape · 1fr
baritone|8|7sus4|6.8.7.9|E-shape · 6fr
baritone|8|7sus4|4.6.4.4|Alt · 4fr
baritone|8|7sus4|6.6.4.2|D-shape · 6fr
baritone|8|m7b5|6.7.7.7|E-shape · 6fr
baritone|8|m7b5|0.1.0.2|Open
baritone|8|m7b5|4.4.3.4|Alt · 4fr
baritone|8|m7b5|6.4.3.2|D-shape · 6fr
baritone|9|5|x.2.5.5|G-shape · 2fr
baritone|9|5|7.9.10.x|E-shape · 7fr
baritone|9|5|7.9.5.x|D-shape · 7fr
baritone|9|5|x.x.5.5|Alt · 5fr
baritone|9|6|7.9.7.9|E-shape · 7fr
baritone|9|6|2.2.2.2|G-shape · 2fr
baritone|9|6|4.2.2.0|Open
baritone|9|6|4.6.5.5|Alt · 5fr
baritone|9|7|7.6.5.3|D-shape alt · 7fr
baritone|9|9|7.6.8.7|D-shape · 7fr
baritone|9|9|5.4.2.5|Alt · 5fr
baritone|9|9|9.12.10.9|B-shape · 10fr
baritone|9|9|7.12.12.9|E-shape · 7fr
baritone|9|major|11.9.10.9|B-shape · 10fr
baritone|9|m|10.9.10.8|B-shape · 10fr
baritone|9|m7|7.5.5.3|D-shape alt · 7fr
baritone|9|maj7|7.6.5.4|D-shape alt · 7fr
baritone|9|sus2|7.4.5.5|D-shape alt · 7fr
baritone|9|sus2|2.4.5.5|Alt · 5fr
baritone|9|sus4|0.2.3.0|Open
baritone|9|sus4|2.2.3.5|G-shape · 2fr
baritone|9|m6|7.9.7.8|E-shape · 7fr
baritone|9|m6|2.2.1.2|C-shape · 2fr
baritone|9|m6|4.5.5.5|Alt · 5fr
baritone|9|m6|10.11.10.12|B-shape · 10fr
baritone|9|add9|7.6.5.7|D-shape · 7fr
baritone|9|add9|9.9.10.9|B-shape · 10fr
baritone|9|add9|2.4.2.5|Alt · 5fr
baritone|9|add9|7.9.12.9|E-shape · 7fr
baritone|9|dim|7.5.4.5|D-shape · 7fr
baritone|9|dim|7.8.10.8|E-shape · 7fr
baritone|9|dim|10.8.10.8|B-shape · 10fr
baritone|9|dim|1.2.1.5|C-shape · 2fr
baritone|9|dim7|7.8.7.8|E-shape · 7fr
baritone|9|dim7|1.2.1.2|C-shape · 2fr
baritone|9|dim7|4.5.4.5|Alt · 5fr
baritone|9|dim7|10.11.10.11|B-shape · 10fr
baritone|9|aug|7.6.6.5|D-shape · 7fr
baritone|9|aug|7.10.10.9|E-shape · 7fr
baritone|9|aug|3.2.2.1|C-shape · 2fr
baritone|9|aug|3.2.2.5|G-shape · 2fr
baritone|9|7sus4|2.2.3.3|G-shape · 2fr
baritone|9|7sus4|7.9.8.10|E-shape · 7fr
baritone|9|7sus4|5.7.5.5|Alt · 5fr
baritone|9|7sus4|7.7.5.3|D-shape · 7fr
baritone|9|m7b5|7.8.8.8|E-shape · 7fr
baritone|9|m7b5|1.2.1.3|C-shape · 2fr
baritone|9|m7b5|5.5.4.5|Alt · 5fr
baritone|9|m7b5|7.5.4.3|D-shape · 7fr
baritone|10|5|x.3.6.6|G-shape · 3fr
baritone|10|5|8.10.11.x|E-shape · 8fr
baritone|10|5|8.10.6.x|D-shape · 8fr
baritone|10|5|x.x.6.6|Alt · 6fr
baritone|10|6|8.10.8.10|E-shape · 8fr
baritone|10|6|3.3.3.3|G-shape · 3fr
baritone|10|6|5.7.6.6|Alt · 6fr
baritone|10|6|5.3.3.1|C-shape · 3fr
baritone|10|7|3.3.3.4|G-shape · 3fr
baritone|10|7|8.7.6.4|D-shape alt · 8fr
baritone|10|9|8.7.9.8|D-shape · 8fr
baritone|10|9|0.3.1.4|Open
baritone|10|9|6.5.3.6|Alt · 6fr
baritone|10|9|10.13.11.10|B-shape · 11fr
baritone|10|major|0.3.3.1|Open
baritone|10|major|3.3.3.6|G-shape · 3fr
baritone|10|m|3.3.2.1|C-shape · 3fr
baritone|10|m|11.10.11.9|B-shape · 11fr
baritone|10|m7|8.6.6.4|D-shape alt · 8fr
baritone|10|m7|3.3.2.4|C-shape · 3fr
baritone|10|maj7|8.7.6.5|D-shape alt · 8fr
baritone|10|maj7|3.3.3.5|G-shape · 3fr
baritone|10|sus2|8.5.6.6|D-shape alt · 8fr
baritone|10|sus2|3.3.1.1|C-shape · 3fr
baritone|10|sus2|3.5.6.6|Alt · 6fr
baritone|10|sus4|1.3.4.1|C-shape · 3fr
baritone|10|sus4|3.3.4.6|G-shape · 3fr
baritone|10|m6|8.10.8.9|E-shape · 8fr
baritone|10|m6|3.3.2.3|C-shape · 3fr
baritone|10|m6|5.6.6.6|Alt · 6fr
baritone|10|m6|11.12.11.13|B-shape · 11fr
baritone|10|add9|8.7.6.8|D-shape · 8fr
baritone|10|add9|10.10.11.10|B-shape · 11fr
baritone|10|add9|0.3.1.1|Open
baritone|10|add9|3.5.3.6|Alt · 6fr
baritone|10|dim|2.3.2.0|Open
baritone|10|dim|8.6.5.6|D-shape · 8fr
baritone|10|dim|8.9.11.9|E-shape · 8fr
baritone|10|dim|11.9.11.9|B-shape · 11fr
baritone|10|dim7|8.9.8.9|E-shape · 8fr
baritone|10|dim7|2.3.2.3|C-shape · 3fr
baritone|10|dim7|5.6.5.6|Alt · 6fr
baritone|10|dim7|11.12.11.12|B-shape · 11fr
baritone|10|aug|8.7.7.6|D-shape · 8fr
baritone|10|aug|0.3.3.2|Open
baritone|10|aug|8.11.11.10|E-shape · 8fr
baritone|10|aug|4.3.3.6|G-shape · 3fr
baritone|10|7sus4|3.3.4.4|G-shape · 3fr
baritone|10|7sus4|8.10.9.11|E-shape · 8fr
baritone|10|7sus4|6.8.6.6|Alt · 6fr
baritone|10|7sus4|8.8.6.4|D-shape · 8fr
baritone|10|m7b5|8.9.9.9|E-shape · 8fr
baritone|10|m7b5|2.3.2.4|C-shape · 3fr
baritone|10|m7b5|6.6.5.6|Alt · 6fr
baritone|10|m7b5|8.6.5.4|D-shape · 8fr
baritone|11|5|x.4.0.2|Open
baritone|11|5|x.x.0.2|Open alt
baritone|11|5|x.4.7.7|G-shape · 4fr
baritone|11|5|9.11.7.x|D-shape · 9fr
baritone|11|6|9.11.9.11|E-shape · 9fr
baritone|11|6|4.4.4.4|G-shape · 4fr
baritone|11|6|1.1.0.2|Open
baritone|11|6|6.8.7.7|Alt · 7fr
baritone|11|7|1.2.0.2|Open
baritone|11|7|4.4.4.5|G-shape · 4fr
baritone|11|9|9.8.10.9|D-shape · 9fr
baritone|11|9|7.6.4.7|Alt · 7fr
baritone|11|9|1.4.2.5|C-shape · 4fr
baritone|11|9|7.8.12.9|B-shape · 12fr
baritone|11|major|1.4.0.2|Open
baritone|11|major|4.4.4.7|G-shape · 4fr
baritone|11|m|0.4.0.2|Open
baritone|11|m|4.7.7.7|Alt · 7fr
baritone|11|m7|0.2.0.2|Open
baritone|11|m7|9.7.7.5|D-shape alt · 9fr
baritone|11|maj7|9.8.7.6|D-shape alt · 9fr
baritone|11|maj7|1.3.0.2|Open
baritone|11|sus2|9.6.7.7|D-shape alt · 9fr
baritone|11|sus2|4.4.2.2|C-shape · 4fr
baritone|11|sus2|4.6.7.7|Alt · 7fr
baritone|11|sus4|4.4.0.0|Open
baritone|11|sus4|4.4.5.7|G-shape · 4fr
baritone|11|m6|9.11.9.10|E-shape · 9fr
baritone|11|m6|0.1.0.2|Open
baritone|11|m6|4.4.3.4|C-shape · 4fr
baritone|11|m6|6.7.7.7|Alt · 7fr
baritone|11|add9|9.8.7.9|D-shape · 9fr
baritone|11|add9|4.6.4.7|Alt · 7fr
baritone|11|add9|1.4.2.2|C-shape · 4fr
baritone|11|add9|11.11.12.11|B-shape · 12fr
baritone|11|dim|9.7.6.7|D-shape · 9fr
baritone|11|dim|0.4.0.1|Open
baritone|11|dim|3.7.3.7|Alt · 7fr
baritone|11|dim|9.10.12.10|E-shape · 9fr
baritone|11|dim7|9.10.9.10|E-shape · 9fr
baritone|11|dim7|0.1.0.1|Open
baritone|11|dim7|3.4.3.4|C-shape · 4fr
baritone|11|dim7|6.7.6.7|Alt · 7fr
baritone|11|aug|9.8.8.7|D-shape · 9fr
baritone|11|aug|1.0.0.3|Open
baritone|11|aug|1.4.0.3|Open alt
baritone|11|aug|5.4.4.7|G-shape · 4fr
baritone|11|7sus4|2.2.0.2|Open
baritone|11|7sus4|4.4.5.5|G-shape · 4fr
baritone|11|7sus4|7.9.7.7|Alt · 7fr
baritone|11|7sus4|9.9.7.5|D-shape · 9fr
baritone|11|m7b5|9.10.10.10|E-shape · 9fr
baritone|11|m7b5|0.2.0.1|Open
baritone|11|m7b5|3.4.3.5|C-shape · 4fr
baritone|11|m7b5|7.7.6.7|Alt · 7fr
`;

export interface ExtraVoicing {
  instrument: ChordInstrument;
  rootPc: number;
  type: ChordTypeId;
  frets: readonly (number | null)[];
  shapeLabel: string;
}

export const EXTRA_VOICINGS: readonly ExtraVoicing[] = DATA.trim()
  .split("\n")
  .map((line) => {
    const [instrument, rootPc, type, frets, shapeLabel] = line.split("|");
    return {
      instrument: instrument as ChordInstrument,
      rootPc: Number(rootPc),
      type: type as ChordTypeId,
      frets: (frets ?? "").split(".").map((f) => (f === "x" ? null : Number(f))),
      shapeLabel: shapeLabel ?? "",
    };
  });
