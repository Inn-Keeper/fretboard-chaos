# Major-scale Fingering Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace triad-only fingering maps with geometry-first major-scale positions, including an automatic three-notes-per-string pattern when finger 1 anchors the root.

**Architecture:** Keep CAGED's triad `Interval` model unchanged and add a separate `ScaleDegree` model to the shared music layer. Fingers 2 and 3 reuse the existing four-fret position algorithm with all seven major-scale degrees; finger 1 uses a deterministic ascending three-notes-per-string generator based on absolute guitar-string pitches.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Node's built-in test/assert APIs executed through `tsx`, pnpm.

## Global Constraints

- The fingering view uses R, 2, 3, 4, 5, 6, and 7.
- R, 3, and 5 remain prominent; 2, 4, 6, and 7 remain visually quieter.
- Finger 1 automatically uses three notes per string from the anchored root toward higher strings.
- Fingers 2 and 3 remain inside a four-fret hand position.
- The fingering board renders through fret 18.
- Existing note, degree, finger-label, and show-all controls continue to work.
- Do not add a UI component library or class-name dependency.
- Use test-first development for every behavior change.

---

### Task 1: Repository and verification foundation

**Files:**
- Create: `.gitignore`
- Create: `README.md`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: the existing downloaded v0 project and approved design specification.
- Produces: a Git repository on `main`, a `feat/major-scale-fingerings` branch, and runnable `test`, `typecheck`, and `build` commands.

- [ ] **Step 1: Initialize the repository**

Run:

```bash
git init -b main
```

Expected: an empty Git repository with `main` as the current branch.

- [ ] **Step 2: Add repository exclusions**

Create `.gitignore`:

```gitignore
node_modules/
.next/
out/
*.tsbuildinfo
.env*
.DS_Store
._*
guitar-fretboard-navigator.zip
```

- [ ] **Step 3: Make package commands truthful and add the native-test loader**

Update `package.json` so its identifying and command sections are:

```json
{
  "name": "fretboard-chaos",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "tsx --test tests/*.test.*",
    "typecheck": "tsc --noEmit"
  }
}
```

Keep the existing runtime and TypeScript/Tailwind dependencies, remove the stale `pnpm.overrides.hono` block, and add `"tsx": "^4.20.3"` to `devDependencies`.

Run:

```bash
pnpm install
```

Expected: the lockfile records `tsx`; no `hono`, `clsx`, shadcn, or UI-library packages remain.

- [ ] **Step 4: Add a concise project README**

Create `README.md`:

```markdown
# Fretboard Chaos

An interactive guitar-fretboard visualizer for seeing CAGED chord shapes and
major-scale fingering geometry across the neck.

## Development

```bash
pnpm install
pnpm dev
```

## Verification

```bash
pnpm test
pnpm typecheck
pnpm build
```

The current scope is standard tuning, major chords, major-scale positions, and
three-notes-per-string geometry.
```

- [ ] **Step 5: Commit the imported baseline**

Run:

```bash
git add .gitignore README.md app components docs lib next.config.mjs package.json pnpm-lock.yaml postcss.config.mjs public tsconfig.json
git commit -m "chore: initialize fretboard chaos"
git switch -c feat/major-scale-fingerings
```

Expected: one baseline commit on `main`; feature work begins on `feat/major-scale-fingerings`.

### Task 2: Seven-degree positional scale engine

**Files:**
- Create: `tests/fingering.test.ts`
- Modify: `lib/music.ts`
- Modify: `lib/fingering.ts`

**Interfaces:**
- Consumes: `OPEN_STRINGS`, selected root pitch class, anchor string, and `FingerId`.
- Produces: `ScaleDegree`, `scaleDegreeOf(pitchClass, root)`, and `FingerNote.degree`.

- [ ] **Step 1: Write the failing positional-scale test**

Create `tests/fingering.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'
import { ANCHOR_STRINGS, computeFingering, type FingerId } from '../lib/fingering'

const MAJOR_DEGREES = ['R', '2', '3', '4', '5', '6', '7']

test('fingers 2 and 3 expose all major-scale degrees inside four frets', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      for (const startFinger of [2, 3] as FingerId[]) {
        const result = computeFingering(root, anchorString, startFinger)
        const anchor = result.notes.find((note) => note.isAnchor)

        assert.equal(anchor?.finger, startFinger)
        assert.deepEqual(
          [...new Set(result.notes.map((note) => note.degree))].sort(),
          [...MAJOR_DEGREES].sort(),
        )
        assert.ok(result.notes.every((note) => note.fret >= result.windowStart))
        assert.ok(result.notes.every((note) => note.fret <= result.windowEnd))
        assert.equal(result.windowEnd - result.windowStart, 3)
      }
    }
  }
})
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test
```

Expected: FAIL because current fingering notes do not expose `degree` and only contain R, 3, and 5.

- [ ] **Step 3: Add the major-scale degree model**

Add to `lib/music.ts`:

```ts
export type ScaleDegree = 'R' | '2' | '3' | '4' | '5' | '6' | '7'

const SCALE_DEGREES: Partial<Record<number, ScaleDegree>> = {
  0: 'R',
  2: '2',
  4: '3',
  5: '4',
  7: '5',
  9: '6',
  11: '7',
}

export function scaleDegreeOf(pitchClass: number, root: number): ScaleDegree | null {
  const semitones = (((pitchClass - root) % 12) + 12) % 12
  return SCALE_DEGREES[semitones] ?? null
}

export const SCALE_DEGREE_COLORS: Record<ScaleDegree, string> = {
  R: INTERVAL_COLORS.R,
  '2': 'oklch(0.66 0.02 260)',
  '3': INTERVAL_COLORS['3'],
  '4': 'oklch(0.66 0.02 260)',
  '5': INTERVAL_COLORS['5'],
  '6': 'oklch(0.66 0.02 260)',
  '7': 'oklch(0.66 0.02 260)',
}
```

Update the four-fret branch of `computeFingering()` to use `scaleDegreeOf`, store `degree`, and keep notes only when the result is non-null. For fingers 2 and 3, move an anchored root up an octave only when `rootFret < startFinger - 1`.

- [ ] **Step 4: Run the test and verify GREEN**

Run:

```bash
pnpm test
```

Expected: PASS for all 72 combinations of 12 roots, three anchor strings, and fingers 2/3.

- [ ] **Step 5: Commit the positional engine**

Run:

```bash
git add tests/fingering.test.ts lib/music.ts lib/fingering.ts
git commit -m "feat: map major scales to anchored positions"
```

### Task 3: Finger-1 three-notes-per-string engine

**Files:**
- Modify: `tests/fingering.test.ts`
- Modify: `lib/fingering.ts`

**Interfaces:**
- Consumes: selected root, anchor string, standard-tuning absolute pitches, and scale-degree lookup.
- Produces: finger-1 results with `pattern: "three-notes-per-string"` and exactly three consecutive scale notes on every string from the anchor upward.

- [ ] **Step 1: Add the failing 3NPS test**

Append to `tests/fingering.test.ts`:

```ts
test('finger 1 produces three scale notes per string from the anchor upward', () => {
  for (let root = 0; root < 12; root++) {
    for (const anchorString of ANCHOR_STRINGS) {
      const result = computeFingering(root, anchorString, 1)
      const strings = new Map<number, typeof result.notes>()

      for (const note of result.notes) {
        strings.set(note.string, [...(strings.get(note.string) ?? []), note])
      }

      assert.equal(result.pattern, 'three-notes-per-string')
      assert.deepEqual([...strings.keys()], [0, 1, 2, 3, 4, 5].slice(anchorString))
      assert.ok([...strings.values()].every((notes) => notes.length === 3))
      assert.ok([...strings.values()].every((notes) => notes[0].finger === 1))
      assert.ok([...strings.values()].every((notes) => notes[2].finger === 4))
      assert.equal(result.notes.find((note) => note.isAnchor)?.finger, 1)
      assert.ok(result.notes.every((note) => note.fret <= 18))
    }
  }
})
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test
```

Expected: FAIL because finger 1 still returns a four-fret positional map without a `pattern` discriminator or three notes on every displayed string.

- [ ] **Step 3: Implement the deterministic 3NPS generator**

Add to `lib/fingering.ts`:

```ts
const OPEN_STRING_PITCHES = [40, 45, 50, 55, 59, 64]
export const FINGERING_FRETS = 18

function middleFinger(firstFret: number, middleFret: number, lastFret: number): 2 | 3 {
  return middleFret - firstFret <= lastFret - middleFret ? 2 : 3
}

function nextScalePitch(pitch: number, root: number): number {
  let next = pitch + 1
  while (scaleDegreeOf(next % 12, root) === null) next++
  return next
}
```

Implement a `computeThreeNotesPerString(root, anchorString)` branch that:

```ts
function computeThreeNotesPerString(root: number, anchorString: number): FingeringResult {
  let rootFret = (((root - OPEN_STRINGS[anchorString]) % 12) + 12) % 12
  if (rootFret < 1) rootFret += 12

  const notes: FingerNote[] = []
  let previousPitch = OPEN_STRING_PITCHES[anchorString] + rootFret

  for (let string = anchorString; string < OPEN_STRINGS.length; string++) {
    let firstPitch =
      string === anchorString ? previousPitch : OPEN_STRING_PITCHES[string]

    while (
      string !== anchorString &&
      (firstPitch <= previousPitch || scaleDegreeOf(firstPitch % 12, root) === null)
    ) {
      firstPitch++
    }

    const secondPitch = nextScalePitch(firstPitch, root)
    const thirdPitch = nextScalePitch(secondPitch, root)
    const pitches = [firstPitch, secondPitch, thirdPitch]
    const frets = pitches.map((pitch) => pitch - OPEN_STRING_PITCHES[string])
    const fingers = [
      1,
      middleFinger(frets[0], frets[1], frets[2]),
      4,
    ] as const

    pitches.forEach((pitch, index) => {
      notes.push({
        string,
        fret: frets[index],
        pitchClass: pitch % 12,
        degree: scaleDegreeOf(pitch % 12, root)!,
        finger: fingers[index],
        isAnchor: string === anchorString && index === 0,
      })
    })

    previousPitch = thirdPitch
  }

  const frets = notes.map((note) => note.fret)
  return {
    root,
    anchorString,
    startFinger: 1,
    pattern: 'three-notes-per-string',
    rootFret,
    windowStart: Math.min(...frets),
    windowEnd: Math.max(...frets),
    notes,
    centroidFret: frets.reduce((sum, fret) => sum + fret, 0) / frets.length,
  }
}
```

Return this branch immediately when `startFinger === 1`; return `pattern: "position"` for fingers 2 and 3.

- [ ] **Step 4: Run the test and verify GREEN**

Run:

```bash
pnpm test
```

Expected: both positional and 3NPS tests pass across every root and anchor string.

- [ ] **Step 5: Commit the 3NPS engine**

Run:

```bash
git add tests/fingering.test.ts lib/fingering.ts
git commit -m "feat: add three-note-per-string geometry"
```

### Task 4: Scale-focused fretboard presentation

**Files:**
- Create: `tests/fingering-ui.test.tsx`
- Modify: `components/fingering-fretboard.tsx`
- Modify: `components/fingering-visualizer.tsx`
- Modify: `app/page.tsx`
- Modify: `lib/fingering.ts`

**Interfaces:**
- Consumes: `FingeringResult`, `ScaleDegree`, `SCALE_DEGREE_COLORS`, and `FINGERING_FRETS`.
- Produces: a fret-18 major-scale board with chord-tone emphasis, scale-degree labels, updated educational copy, and unchanged show-all controls.

- [ ] **Step 1: Write the failing presentation test**

Create `tests/fingering-ui.test.tsx`:

```tsx
import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { FingeringVisualizer } from '../components/fingering-visualizer'

test('the fingering view explains major-scale and 3NPS geometry', () => {
  const html = renderToStaticMarkup(<FingeringVisualizer />)

  assert.match(html, /Major-scale geometry/)
  assert.match(html, /3 notes per string/)
  assert.match(html, /Other scale tones/)
  assert.match(html, />18</)
})
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
pnpm test
```

Expected: FAIL because the current copy, legend, and fretboard still describe triad geometry and stop at fret 15.

- [ ] **Step 3: Update the fretboard renderer**

In `components/fingering-fretboard.tsx`:

- use `FINGERING_FRETS` for width, fret wires, markers, and fret numbers;
- color notes with `SCALE_DEGREE_COLORS[n.degree]`;
- display `n.degree` in degree-label mode;
- change the accessible label and comments from triad shapes to major-scale geometry;
- keep the anchored-root outline, per-position hulls, and show-all union behavior.

- [ ] **Step 4: Update controls, legend, and learning copy**

In `components/fingering-visualizer.tsx`:

- rename the readout to `Major-scale geometry`;
- describe finger 1 as `3 notes per string`;
- show legend entries for Root, Major 3rd, Perfect 5th, and `Other scale tones · 2, 4, 6, 7`;
- keep note, degree, and finger labels;
- keep the existing show-all switch and finger-colored geometry legend.

Update `FINGER_DIRECTION` so finger 1 describes the ascending 3NPS pattern and fingers 2/3 describe their four-fret major-scale positions.

Update `app/page.tsx` to refer to three major-scale geometries rather than triad geometry.

- [ ] **Step 5: Run tests and verify GREEN**

Run:

```bash
pnpm test
pnpm typecheck
```

Expected: all engine and presentation tests pass; TypeScript exits zero.

- [ ] **Step 6: Commit the presentation**

Run:

```bash
git add tests/fingering-ui.test.tsx components/fingering-fretboard.tsx components/fingering-visualizer.tsx app/page.tsx lib/fingering.ts
git commit -m "feat: visualize major-scale fingering geometry"
```

### Task 5: Production verification and GitHub publication

**Files:**
- Modify only if verification exposes an in-scope defect.

**Interfaces:**
- Consumes: the completed feature branch.
- Produces: verified `main`, a private `Inn-Keeper/fretboard-chaos` GitHub repository, and an upstream-tracking push.

- [ ] **Step 1: Run the complete verification suite**

Run:

```bash
pnpm test
pnpm typecheck
pnpm build
```

Expected: all tests pass, TypeScript exits zero, and Next reports a successful static `/` build.

- [ ] **Step 2: Verify the real production page**

Run:

```bash
pnpm start --hostname 127.0.0.1 --port 3013
curl -sS -o /tmp/fretboard-chaos-final.html -w '%{http_code}\n' http://127.0.0.1:3013/
```

Expected: HTTP `200`; rendered HTML contains `Major-scale geometry`, `3 notes per string`, and `Show all starting fingers`.

- [ ] **Step 3: Fast-forward main**

Run:

```bash
git switch main
git merge --ff-only feat/major-scale-fingerings
git status --short
```

Expected: `main` contains all feature commits and the status is clean.

- [ ] **Step 4: Create and push the GitHub repository**

Run:

```bash
gh repo create Inn-Keeper/fretboard-chaos --private --source=. --remote=origin --push
```

Expected: GitHub creates `https://github.com/Inn-Keeper/fretboard-chaos`, pushes `main`, and configures `origin/main` as the upstream.

- [ ] **Step 5: Verify publication**

Run:

```bash
git remote -v
git status --short --branch
gh repo view Inn-Keeper/fretboard-chaos --json name,visibility,url,defaultBranchRef
```

Expected: `origin` points to the new repository, visibility is `PRIVATE`, default branch is `main`, and the working tree is clean.
