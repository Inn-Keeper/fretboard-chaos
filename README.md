# Fretboard

An interactive guitar-theory workspace for learning the neck as connected
geometry and musical motion—not as isolated boxes to memorize.

It is built around standard tuning and lets you move from seeing a scale or
chord shape to hearing, locating, and playing the next useful note.

![Fretboard maps on desktop](docs/screenshots/maps-desktop.png)

## What it includes

### Fretboard maps

- Choose a root and a major, minor, pentatonic, blues, harmonic-minor, melodic-minor, or custom scale.
- Compare movable CAGED windows with the scale tones that live inside them.
- Study compact positions, 3-notes-per-string patterns, pentatonic boxes, and two-string octave figures.
- Show every position at once, with matching outlines and colors.
- Trace two opposite root–third–fifth routes and use the recall exercise to rebuild a compact figure from its root. Recall marks a finished figure and offers the next root anchor.
- Press **Find** in the toolbar to locate the root, third, and fifth one at a time inside each CAGED window, with an optional interval to hear. Once the window is complete, replay its tones together or click a note to hear it alone.
- Open **How CAGED works** on the CAGED card for a short explanation of the five shapes.

<p>
  <img src="docs/screenshots/find-practice.png" alt="Find practice with the root and third found, asking for the fifth" width="320">
  <img src="docs/screenshots/recall-complete.png" alt="Recall exercise showing Figure complete" width="480">
</p>

### Through changes

- Connect guide tones through major ii–V–I and minor ii–V–i progressions.
- Expand the view from guide tones to seventh chords and context-aware tensions.
- Switch between degree and note labels, then practice the movement by ear.
- Start a timed prompt with adjustable tempo, subdivisions, rests, motif constraints, metronome, and separate chord/metronome volumes.
- Hold the selected change for open practice, or create a free chord from a root, preset, and editable chord tones.

![Through changes on desktop](docs/screenshots/through-changes-desktop.png)

The layout adapts to phone widths:

<img src="docs/screenshots/maps-phone.png" alt="Fretboard maps on a phone" width="260">

## Run locally

Requirements: Node.js 22+ and pnpm.

```bash
pnpm install
pnpm dev
```

Vite prints the local URL, normally `http://localhost:5173`. Use the header
navigation to switch between **Fretboard maps** and **Through changes**.

The sound tools use the browser Web Audio API. Click one of the play controls
first, since browsers require a user gesture before they allow audio.

## Practice flow

1. In **Fretboard maps**, pick one root and scale, press **Find** to locate its chord tones, then compare its CAGED and fingering views.
2. Turn on **Show all** only after you can identify the current position; use the repeated colors and outlines as orientation, not as a new pattern to memorize.
3. Use the recall exercise to rebuild the same local geometry from its anchored root, then move to the next root anchor when the figure is complete.
4. In **Through changes**, begin with **Guide tones**, select a string pair, and follow the third/seventh movement across the progression.
5. Add **Seventh chords** and **Tensions**, then use **Hear and find** and **Play in time** to remove visual dependency.
6. Use **Chord hold** for unmetered repetition or start tempo from the same panel to practice it with time.

## Verify changes

```bash
pnpm typecheck
pnpm test
pnpm build
```

The tests cover the theory models, scale and fingering geometry, CAGED windows,
recall behavior, harmony/voice-leading logic, and the rendered page contracts.

## Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Browser Web Audio API
- Node's built-in test runner via `tsx`
