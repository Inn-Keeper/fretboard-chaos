# Changelog

## Unreleased

### 2026-12-03

#### Added

- Find by ear offers standalone chord-tone and ascending interval practice. Through changes opens the exercise with the destination chord and selected string pair.

#### Changed

- Through changes puts the fretboard and practice actions ahead of setup, explains each note movement, and starts timed playback from the selected chord.

#### Fixed

- Stopping timed practice releases the backing chord. Changing subdivision restarts the current bar so the backing and cues stay in sync.
- Ear-training rounds move keyboard focus to the next action and skip unavailable frets.
- Find by ear distinguishes the active exercise, correct answer, and unavailable frets.

### 2026-12-02

#### Changed

- Bi-diagonal Harmony opens on the Low E anchor and Triads opens on the E-A-D string set.

#### Added

- Bi-diagonal Harmony has a Body path choice: Diagonal climbs one string per note, Along string keeps R, 3rd, 5th on each string before moving up.
- Bi-diagonal Harmony has a Show all switch that overlays the paths from the Low E, A, and D root anchors, labelling each path's starting string.
- A Triads board shows the key's triad on each adjacent string set in root position and both inversions, one at a time or all at once.

#### Changed

- CAGED shape letters stay readable in the phone's whole-neck overview.
- Each CAGED outline shows its shape letter at the top-left corner.
- CAGED shape colors no longer reuse the root, 3rd, and 5th colors, and C and D are easier to tell apart.
- Root, 3rd, and 5th colors are brighter.
- Scale tones outside the root, 3rd, and 5th are darker and partly transparent on the fretboard, so chord tones stand out.
- The Find dialog's header names the scale or mode being practiced, for example "G Dorian · C shape" instead of "G · C shape".
- The CAGED board's screen-reader label names the visible shapes and the fret span they cover, for example "C and A shapes, frets 0–5".
- Fingering, Bi-diagonal, and Recall option rows use the same compact phone layout as the CAGED card.
- Option buttons and chips are shorter: 2rem with a mouse and 2.25rem on touch screens, down from 2.25rem and 2.5rem.
- On phones, the CAGED card's view options share one row where they fit (shortening "Shape outlines" to "Outlines"), with tighter shape chips and card padding.
- The root note picker opens an in-app panel of key chips instead of the browser's native list.
- Find practice draws its window like the main fretboard, keeps found notes on it in their degree colors, moves to the next tone automatically, and animates correct taps, misses, progress, and completion.
- After completing a Find window, Hear all plays its tones in order and then together, and each found note plays when clicked.
- Find practice shows open strings as dashed lines left of the nut.

#### Fixed

- Bi-diagonal paths climb one string per note without skipping or doubling back, fanning out from the root as two diagonals that reach the high E string; each direction starts from the root occurrence that gives it room.
- The Find button names the same 5th the Find dialog asks for, so ♭5 and ♯5 scales (Locrian, Minor blues, Altered, Lydian augmented) list all three notes.
- Note names never show double sharps or flats; those notes use the plain name instead (A# major's C## shows as D).
- Find practice and the Recall board stay readable on small phones: the Find dialog uses the full screen width, and Recall labels enlarge below 480 px.
- Find's Hear interval plays an octave higher, sounds the root against its octave instead of a unison, and shows when it is playing.
- Closing Find with Escape or Close returns keyboard focus to the Find button instead of the page start.
- Compact option buttons on phones are at least 44 px wide, so single-letter options like A, D, and 1–3 are easier to tap.

## v0.2.0 — 2026-12-02

### 2026-12-02

#### Changed

- Show a visible Fretboard maps title with a one-line intro and a suggested first step.
- Moved "How CAGED works" beside the CAGED card and explained the five shape names.
- Recall now says when a figure is complete, clears wrong-tap marks, and offers the next root anchor.

### 2026-12-01

#### Changed

- Consolidated Maps headings, shortened shape references, and grouped optional fingering overlays beneath a disclosure.
- Restored neutral CAGED reference cards with colored letter badges and a selected edge accent.
