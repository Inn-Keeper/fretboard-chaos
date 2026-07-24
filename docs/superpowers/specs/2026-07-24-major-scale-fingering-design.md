# Major-scale fingering design

## Goal

Make the major scale's fretboard geometry easy to absorb by sight, without
requiring drills or theory-heavy training. The view should remain an
exploration tool: choose a root, anchor string, and starting finger, then see
the useful pattern immediately.

## Musical model

- The fingering view uses the seven-note major scale: R, 2, 3, 4, 5, 6, 7.
- The selected root and anchor string continue to define the anchored root note.
- R, 3, and 5 remain visually prominent as the major chord tones.
- Degrees 2, 4, 6, and 7 use a quieter neutral treatment so the complete scale
  is visible without hiding the chord structure.

## Starting-finger behavior

### Finger 1

Finger 1 automatically shows a three-notes-per-string major-scale pattern.

- The pattern begins with the selected root under finger 1 on the selected
  anchor string.
- It continues toward the higher-pitched strings.
- Every displayed string contains exactly three consecutive scale notes.
- The first and last notes on a string use fingers 1 and 4. The middle note
  uses finger 2 when it is closer to the first note and finger 3 when it is
  closer to the last; equal spacing uses finger 2.
- The fingering fretboard renders through fret 18 so the full pattern is not
  truncated near the 12th fret.

### Fingers 2 and 3

Finger 2 shows every major-scale tone inside a four-fret hand position. Finger
3 uses a five-fret reach so the index can cover notes three frets below the
anchored root, including the A-string 2 when C is anchored on low E.

- The anchored root remains under the selected starting finger.
- Notes outside the compact position are not shown.
- Finger labels continue to follow the fret-to-finger mapping inside the
  position.

## Visual behavior

- Scale-degree labels show R through 7.
- Note-name and finger-number label modes continue to work.
- The anchored root retains its bright outline.
- Individual notes remain the primary geometry; outlines stay behind the notes
  and must not overpower their pattern.
- "Show all starting fingers" overlays the finger-1 three-notes-per-string
  pattern with the finger-2 and finger-3 positional maps.
- The show-all legend continues to identify the three starting-finger
  geometries.
- Copy refers to major-scale positions rather than triad geometry.

## Architecture

- Extend the music-theory layer with a separate `ScaleDegree` model rather than
  widening the existing triad-only `Interval` type used by CAGED.
- Add a major-scale degree lookup shared by both fingering algorithms.
- Keep the existing four-fret position calculation for fingers 2 and 3.
- Add one deterministic three-notes-per-string generator for finger 1.
- Keep rendering data-driven; do not add hard-coded patterns for individual
  keys.

## Edge cases

- Root pitch classes wrap across octaves without changing scale degrees.
- The anchored root must always be present and use the selected starting finger.
- Finger-1 patterns begin at the chosen anchor string; lower-pitched strings are
  intentionally omitted.
- A full finger-1 pattern must not be silently clipped at fret 15.
- Shared notes in show-all mode remain deduplicated without losing the
  per-position outlines.

## Verification

Focused automated checks will cover:

- all seven major-scale degrees;
- finger-1 patterns containing three scale notes per displayed string;
- finger-1 anchored roots using finger 1;
- finger-2 and finger-3 roots using their selected fingers;
- compact-position bounds for fingers 2 and 3;
- pitch and scale-degree correctness across all 12 roots and all three anchor
  strings.

The production build, strict TypeScript check, and rendered page response must
also pass. Visual browser verification will be performed when browser control
is available.

## Out of scope

- Other scales or modes;
- alternate tunings;
- audio playback or backing tracks;
- training scores, streaks, or memorization drills;
- independent per-finger toggles in show-all mode.
