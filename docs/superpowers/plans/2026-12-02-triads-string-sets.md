# Triads on String Sets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Triads board that shows the key's R/3rd/5th triad as closed shapes on the four adjacent string sets, in three inversions, one at a time or all together.

**Architecture:** Pure shape logic in `lib/triads.ts` (tested with node:test). A new `components/triad-visualizer.tsx` renders controls plus an SVG board inside `NeckViewport`, copying Fingering's control styles and the CAGED board's dot style. `fretboard-lab.tsx` adds the section and nav link.

**Tech Stack:** React 19 + TypeScript, Vite, Tailwind, node:test via tsx.

**Spec:** `docs/superpowers/specs/2026-12-02-triads-string-sets-design.md`

## Global Constraints

- Triad = selected root + `scaleStructure(scale).third` + `.fifth`; no other chords.
- String sets: E-A-D, A-D-G, D-G-B, G-B-E (string indices `[0,1,2]`…`[3,4,5]`, 0 = low E). Inversions: root, 1st, 2nd.
- Frets 0–`NUM_FRETS` (15); a shape is listed only if all three notes fit.
- Dot colours from `SCALE_DEGREE_COLORS`; shape connector lines neutral grey.
- No double accidentals in labels (`degreeNoteName` already guarantees it).
- Commit subjects: short imperative, no type prefix, no AI attribution.
- Run `pnpm typecheck`, `pnpm test`, `pnpm build` before each commit.

## Review Focus

- Scale with no 3rd or no 5th (e.g. custom R 2 4): board shows the message, no crash. Test in Task 1 (`null`) and Task 2 (message).
- Augmented/diminished scales (Lydian augmented, Locrian): third/fifth are 3/♯5 or ♭3/♭5, not 5. Test in Task 1.
- Minor blues has both ♭5 and 5: use `scaleStructure`'s fifth (♭5), matching Find. Test in Task 1.
- G-B string crossing (major-3rd tuning gap): shapes on D-G-B and G-B-E must still be one note per string with correct pitches. Covered by the all-shapes invariant test in Task 1.
- Open-string shapes (fret 0) and the +12 repeat: both positions listed. Test in Task 1.

---

### Task 1: Triad shape logic

**Files:**
- Create: `lib/triads.ts`
- Test: `tests/triads.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Inversion = 'root' | 'first' | 'second'
  export const STRING_SETS: readonly (readonly [number, number, number])[] // [[0,1,2],[1,2,3],[2,3,4],[3,4,5]]
  export const INVERSIONS: readonly Inversion[] // ['root','first','second']
  export type TriadNote = { string: number; fret: number; pitchClass: number; degree: ScaleDegree }
  export type TriadShape = { stringSet: number /* index into STRING_SETS */; inversion: Inversion; notes: [TriadNote, TriadNote, TriadNote] }
  export function triadShapes(root: number, scale: ScaleTemplate): TriadShape[] | null
  ```

- [ ] **Step 1: Write failing tests** in `tests/triads.test.ts`:
  - `C major G-B-E root position sits at frets 5-5-3`: find shape with `stringSet 3, inversion 'root'`; `notes.map(n => n.fret)` deep-equals `[5, 5, 3]`, degrees `['R','3','5']`.
  - `shapes repeat an octave up when they fit`: for C major every `(stringSet, inversion)` shape with max fret ≤ 3 also has a copy with every fret +12 (e.g. G-B-E root at 5-5-3 has no copy, since 17 > 15).
  - `every shape is one note per adjacent string with inversion order`: for roots 0–11 × scales `major`, `natural-minor`, `locrian`, `lydian-augmented`: each shape's strings equal `STRING_SETS[stringSet]`; `pitchClass === (OPEN_STRINGS[s] + fret) % 12`; frets in 0–15; lowest note's degree is R / third / fifth for root / first / second; the three degrees are a permutation of R, third, fifth; max − min fret ≤ 5.
  - `minor and altered triads follow the scale`: A natural-minor degrees set is `{R, ♭3, 5}`; C locrian `{R, ♭3, ♭5}`; C lydian-augmented `{R, 3, ♯5}`; C minor-blues `{R, ♭3, ♭5}`.
  - `scales without a 3rd or 5th have no triad`: `triadShapes(0, createCustomScaleTemplate([0, 2, 5]))` is `null` (check the custom template signature in `lib/scales.ts`).

- [ ] **Step 2: Run** `pnpm exec tsx --test tests/triads.test.ts`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `triadShapes`** in `lib/triads.ts`. Approach: tone order per inversion is a rotation of `[R, third, fifth]`. For each string set and inversion, for each lowest-string fret 0–15 whose pitch matches the first tone, place each next tone on the next string at the lowest fret ≥ (previous fret − 4) with the right pitch (this keeps closed voicings compact across the G-B gap); keep the shape if all frets ≤ 15 and span ≤ 5. Semitones come from `scale.tones` by degree.

- [ ] **Step 4: Run** `pnpm exec tsx --test tests/triads.test.ts`. Expected: PASS. Then `pnpm typecheck`.

- [ ] **Step 5: Commit** `git add lib/triads.ts tests/triads.test.ts && git commit -m "Compute triad shapes on string sets"`

### Task 2: Triads board

**Files:**
- Create: `components/triad-visualizer.tsx`
- Test: `tests/triads-ui.test.tsx`

**Interfaces:**
- Consumes: Task 1 exports; `NeckViewport` (`components/neck-viewport.tsx`); `SCALE_DEGREE_COLORS`, `STRING_LABELS`, `NUM_FRETS`, `degreeNoteName`, `noteName` from `lib/music`; `scaleDisplayName` from `lib/scales`.
- Produces: `export function TriadVisualizer({ root, scale }: { root: number; scale: ScaleTemplate })`

- [ ] **Step 1: Write failing tests** with `renderToStaticMarkup` (pattern: `tests/fingering-ui.test.tsx`):
  - C major renders heading `Triads`, chips `E-A-D`, `A-D-G`, `D-G-B`, `G-B-E`, `Root`, `1st`, `2nd`, a `Show all` switch, and label toggle `Degrees`/`Notes`.
  - Default (G-B-E, Root) renders `data-triad-shape` elements only for that pair, and the board's aria label matches `/Guitar fretboard showing C Ionian triads/`.
  - Custom scale without a 5th renders `/has no triad/` and no `data-triad-shape`.

- [ ] **Step 2: Run** `pnpm exec tsx --test tests/triads-ui.test.tsx`. Expected: FAIL.

- [ ] **Step 3: Implement `TriadVisualizer`.** State: `stringSet` (default 3), `inversion` (default `'root'`), `showAll` (false), `labelMode` (`'degree' | 'note'`, default degree). Chips use `aria-pressed` and the `compact-option` classes as in `fingering-visualizer.tsx`; chips get `disabled` while `showAll` is on. `Show all` is a `role="switch"` button like Fingering's. SVG geometry: copy the CAGED board's constants (`components/fretboard.tsx` `STRING_GAP`, `TOP`, `noteX`, `stringY`, fret/string drawing), frets 0–15. Per shape: a `<g data-triad-shape>` with a grey (`oklch(0.6 0.01 260)`, opacity 0.6, width 2) polyline through its three dots, then three dots (r=15, fill `SCALE_DEGREE_COLORS[degree]`, root gets the light ring as on CAGED). Labels via `degreeNoteName(noteName(root), pitchClass, degree)` or the degree. Draw dots after all lines so overlaps stay readable in Show all; dedupe dots at the same string/fret. A `null` result renders `<p>{noteName(root)} {scaleDisplayName(scale)} has no triad (needs a 3rd and a 5th).</p>` instead of the board.

- [ ] **Step 4: Run** `pnpm exec tsx --test tests/triads-ui.test.tsx`, then `pnpm typecheck`. Expected: PASS.

- [ ] **Step 5: Commit** `git add components/triad-visualizer.tsx tests/triads-ui.test.tsx && git commit -m "Add the triads board"`

### Task 3: Wire into the app

**Files:**
- Modify: `components/fretboard-lab.tsx` (nav list ~line 56, sections after `fingering-geometry` ~line 81)
- Modify: `CHANGELOG.md`
- Test: `tests/shared-context.test.tsx` or `tests/page.test.tsx` (whichever renders `FretboardLab`)

**Interfaces:**
- Consumes: `TriadVisualizer` from Task 2.

- [ ] **Step 1: Write failing test:** rendered app contains `id="triad-geometry"`, a nav link `href="#triad-geometry"` with text `Triads`, positioned after the Fingering link and before Bi-diagonal.
- [ ] **Step 2: Run** the test file. Expected: FAIL.
- [ ] **Step 3: Add** `['#triad-geometry', 'Triads']` to the nav list after Fingering, and a `<section id="triad-geometry" className="scroll-mt-28 md:scroll-mt-14 border-t border-border py-3 sm:py-4">` containing `<TriadVisualizer root={root} scale={scale} />` after the Fingering section. Add CHANGELOG `#### Added` under the current date: "A Triads board shows the key's triad on each adjacent string set in root position and both inversions, one at a time or all at once."
- [ ] **Step 4: Run** `pnpm typecheck && pnpm test && pnpm build`. Expected: all pass. Check at 390px and 1280px with `pnpm dev`: chips wrap, overview works, Show all is legible.
- [ ] **Step 5: Commit** `git add components/fretboard-lab.tsx CHANGELOG.md tests/<file> && git commit -m "Link the triads board from Fretboard maps"`
