# Triads on string sets design

## Intent

Show the key's own triad (root, 3rd, 5th) as three-note shapes on adjacent
string sets, in every inversion, so players see how CAGED scale windows break
down into the small chord shapes used for comping. It follows the Fingering
board's format: pick one shape, or show them all at once.

## Goals

- One triad: the selected root and scale's own R, 3rd and 5th, taken from
  `scaleStructure`. A ♭3 gives a minor triad, ♭3 with ♭5 a diminished one, and
  3 with ♯5 an augmented one, with no extra controls.
- Four adjacent string sets (E-A-D, A-D-G, D-G-B, G-B-E) × three inversions
  (root position, 1st, 2nd) = 12 shapes.
- A "Show all" switch that overlays all 12 shapes on the neck.

## Non-goals

- Chords on other degrees of the scale (ii, iii, …): decided against.
- 7th chords, drop voicings, spread triads, non-adjacent string sets.
- Finger numbers, audio, Find/Recall practice for triads.

## Approaches

1. **New Triads board modelled on Fingering (chosen).** Shape logic goes in
   `lib/triads.ts`, drawing goes in `components/triad-visualizer.tsx`. Shapes
   stay testable and the existing boards don't change. Cost: some drawing code
   that looks like Fingering's.
2. Reuse `FingeringFretboard` to draw triads. Less new code, but triads would
   need flags to switch off fingers, octave pairs and positions, which couples
   the two boards. Rejected.
3. Reuse the CAGED `Fretboard`. It draws scale windows, not three-note shapes,
   so it has the same coupling problem. Rejected.

## Design

### Musical model (`lib/triads.ts`)

- `triadShapes(root, scale)` returns `null` when the scale has no 3rd or no
  5th. Otherwise it returns every shape, each with its string set, inversion
  and three placed notes (string, fret, pitch class, degree).
- Closed voicing: one note per string. The lowest string holds R (root
  position), the 3rd (1st inversion) or the 5th (2nd inversion), and the
  higher strings take the next triad tones upward. Each note uses the nearest
  fret above the previous string's note that has the right pitch.
- Each shape is listed at every position where all three notes fit in frets
  0–15 (`NUM_FRETS`), so a shape that fits at fret 2 also shows at fret 14.

### Board (`components/triad-visualizer.tsx`)

- Controls in the same style as Fingering's: string-set chips (named by their
  strings) and inversion chips (Root, 1st, 2nd), plus a "Show all" switch.
  With "Show all" on, the chips are disabled and all 12 shapes are drawn.
- Labels toggle for degree or note names, using `degreeNoteName`.
- Dots use the existing R/3/5 colours (`SCALE_DEGREE_COLORS`), so a minor
  triad's ♭3 is the same emerald as on the other boards.
- A thin line joins each shape's three dots so you can read the shape. It is
  drawn in neutral grey, not shape colours, to avoid the colour clashes we just
  fixed on CAGED.
- The board sits inside `NeckViewport`, which provides phone scrolling and the
  whole-neck overview.
- If the scale has no triad (for example a custom scale without a 5th), the
  board shows a short message instead.

### App wiring

- New `<section id="triad-geometry">` after Fingering in
  `fretboard-lab.tsx`, with a "Triads" link in the "Geometry views" nav.
- CHANGELOG entry under Added.

## Tests

- `lib/triads.ts`: in C major, the G-B-E root-position shape is at frets
  5-5-3 (G-string C, B-string E, high-E G) and repeats as expected. A minor
  scale gives ♭3. A scale without a 5th returns `null`. Every shape has three
  notes on adjacent strings with the right degrees per inversion.
- Rendered markup: the section and nav link exist, and "Show all" renders 12
  shapes' worth of outlines.

## Builder's calls

- The exact chip labels and how the overlapping lines look in "Show all".
- Whether repeated positions above fret 12 also show when they don't fit
  entirely, as long as no shape is cut off.
