# Shared Scale Perspectives Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Drive CAGED scale windows, scale fingerings, and two directional R–3–5 paths from one shared root and scale selection while keeping all three views visible.

**Architecture:** `FretboardLab` owns one prop-driven musical context and passes one resolved `ScaleTemplate` to three independent visualizers. Pure helpers compute CAGED-window notes and bi-diagonal paths; React components own only view-local controls and SVG presentation. Existing dependencies and the current Vite/React test setup are sufficient.

**Tech Stack:** React 19, TypeScript 5.7, Vite 8, Tailwind CSS 4, Node test runner through `tsx`, server-rendered component assertions.

## Global Constraints

- Keep all three visualizations stacked and visible; jump links scroll but never hide or unmount a view.
- Expose Major variants exactly as Natural, Lydian, Mixolydian, and Harmonic Major.
- Keep predefined `♯4` and `♭5` spellings exact; Custom exposes one enharmonic `♯4/♭5` pitch-class choice.
- Preserve existing Minor, Pentatonic, Custom, 2NPS/3NPS, compact-position, Show All, CAGED shape, label, and outline behavior.
- CAGED outlines remain dashed and unfilled.
- Bi-diagonal paths begin on a selected Low E, A, or D root anchor and show both lower-fret and higher-fret directions simultaneously.
- Never invent missing Custom thirds or fifths; use ghost placeholders and guidance.
- Add no dependency, React Context, global store, URL state, plugin registry, or generic renderer framework.
- Run every command through `rtk`.

---

### Task 1: Expand the shared scale contract

**Files:**
- Modify: `tests/scales.test.ts:12-69`
- Modify: `lib/scales.ts:1-123`
- Modify: `lib/music.ts:194-228`

**Interfaces:**
- Produces: `scaleStructure(scale: ScaleTemplate): ScaleStructure`
- Produces: `scaleDisplayName(scale: ScaleTemplate): string`
- Produces: `emphasizedDegrees(scale: ScaleTemplate): ScaleDegree[]`
- Produces: `otherDegrees(scale: ScaleTemplate): ScaleDegree[]`
- Produces: Major templates with IDs `major`, `lydian`, `mixolydian`, and `harmonic-major`
- Consumed by: every later task

- [ ] **Step 1: Extend the registry test with the approved Major variants and enharmonic Custom slot**

Replace the formula fixture and family assertions in `tests/scales.test.ts` with:

```ts
const EXPECTED_FORMULAS: Record<string, string[]> = {
  major: ['R', '2', '3', '4', '5', '6', '7'],
  lydian: ['R', '2', '3', '♯4', '5', '6', '7'],
  mixolydian: ['R', '2', '3', '4', '5', '6', '♭7'],
  'harmonic-major': ['R', '2', '3', '4', '5', '♭6', '7'],
  'natural-minor': ['R', '2', '♭3', '4', '5', '♭6', '♭7'],
  'harmonic-minor': ['R', '2', '♭3', '4', '5', '♭6', '7'],
  'melodic-minor': ['R', '2', '♭3', '4', '5', '6', '7'],
  'major-pentatonic': ['R', '2', '3', '5', '6'],
  'major-7-pentatonic': ['R', '2', '3', '5', '7'],
  'minor-7-pentatonic': ['R', '♭3', '4', '5', '♭7'],
  'minor-6-pentatonic': ['R', '♭3', '4', '5', '6'],
  'half-diminished-pentatonic': ['R', '♭2', '♭3', '♭5', '♭7'],
  'augmented-major-7-pentatonic': ['R', '2', '3', '♯5', '7'],
}

test('templates can be selected by family', () => {
  assert.deepEqual(
    scaleTemplatesForFamily('major').map((template) => template.id),
    ['major', 'lydian', 'mixolydian', 'harmonic-major'],
  )
  assert.deepEqual(
    scaleTemplatesForFamily('minor').map((template) => template.id),
    ['natural-minor', 'harmonic-minor', 'melodic-minor'],
  )
  assert.equal(scaleTemplatesForFamily('pentatonic').length, 6)
})
```

Change the Custom expectation to:

```ts
assert.deepEqual(
  CUSTOM_DEGREE_OPTIONS.map((option) => option.degree),
  ['R', '♭2', '2', '♭3', '3', '4', '♯4/♭5', '5', '♯5/♭6', '6', '♭7', '7'],
)
```

Add structural-tone coverage:

```ts
test('scale structure preserves altered thirds and fifths without inventing tones', () => {
  assert.deepEqual(scaleStructure(scaleTemplateById('half-diminished-pentatonic')!), {
    third: '♭3',
    fifth: '♭5',
  })
  assert.deepEqual(scaleStructure(scaleTemplateById('augmented-major-7-pentatonic')!), {
    third: '3',
    fifth: '♯5',
  })
  assert.deepEqual(scaleStructure(createCustomScaleTemplate([0, 2, 9])), {
    third: null,
    fifth: null,
  })
  assert.deepEqual(scaleStructure(createCustomScaleTemplate([0, 3, 6])), {
    third: '♭3',
    fifth: '♯4/♭5',
  })
})

test('Major display names do not duplicate the word major', () => {
  assert.equal(scaleDisplayName(scaleTemplateById('major')!), 'Natural major')
  assert.equal(scaleDisplayName(scaleTemplateById('harmonic-major')!), 'Harmonic Major')
})
```

Import `scaleDisplayName` and `scaleStructure` with the existing helpers.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run:

```bash
rtk pnpm exec tsx --test tests/scales.test.ts
```

Expected: FAIL because the three new templates, `♯4/♭5`, and `scaleStructure` do not exist.

- [ ] **Step 3: Add the exact degree variants and Major templates**

Add these members to `ScaleDegree` in `lib/scales.ts`:

```ts
  | '♯4'
  | '♯4/♭5'
```

Change the existing Major label to `Natural`, then insert these templates directly after it:

```ts
{
  id: 'lydian',
  family: 'major',
  label: 'Lydian',
  tones: tones([0, 'R'], [2, '2'], [4, '3'], [6, '♯4'], [7, '5'], [9, '6'], [11, '7']),
  notesPerString: 3,
},
{
  id: 'mixolydian',
  family: 'major',
  label: 'Mixolydian',
  tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [9, '6'], [10, '♭7']),
  notesPerString: 3,
},
{
  id: 'harmonic-major',
  family: 'major',
  label: 'Harmonic Major',
  tones: tones([0, 'R'], [2, '2'], [4, '3'], [5, '4'], [7, '5'], [8, '♭6'], [11, '7']),
  notesPerString: 3,
},
```

Replace the six-semitone Custom entry:

```ts
[6, '♯4/♭5'],
```

- [ ] **Step 4: Add shared scale-presentation and structure helpers**

Append to `lib/scales.ts`:

```ts
export type ScaleStructure = {
  third: Extract<ScaleDegree, '♭3' | '3'> | null
  fifth: Extract<ScaleDegree, '♯4/♭5' | '♭5' | '5' | '♯5' | '♯5/♭6'> | null
}

const THIRD_DEGREES = new Set<ScaleDegree>(['♭3', '3'])
const FIFTH_DEGREES = new Set<ScaleDegree>(['♯4/♭5', '♭5', '5', '♯5', '♯5/♭6'])
const EMPHASIZED_DEGREES = new Set<ScaleDegree>([
  'R',
  ...THIRD_DEGREES,
  ...FIFTH_DEGREES,
])

export function scaleStructure(scale: ScaleTemplate): ScaleStructure {
  const degrees = scale.tones.map((tone) => tone.degree)
  return {
    third:
      (degrees.find((degree) => THIRD_DEGREES.has(degree)) as ScaleStructure['third']) ??
      null,
    fifth:
      (degrees.find((degree) => FIFTH_DEGREES.has(degree)) as ScaleStructure['fifth']) ??
      null,
  }
}

export function scaleDisplayName(scale: ScaleTemplate): string {
  if (scale.family === 'major') {
    return /major$/i.test(scale.label) ? scale.label : `${scale.label} major`
  }
  if (scale.family === 'minor') return `${scale.label} minor`
  if (scale.family === 'pentatonic') return `${scale.label} pentatonic`
  return scale.label
}

export function emphasizedDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => EMPHASIZED_DEGREES.has(degree))
}

export function otherDegrees(scale: ScaleTemplate): ScaleDegree[] {
  return scale.tones
    .map((tone) => tone.degree)
    .filter((degree) => !EMPHASIZED_DEGREES.has(degree))
}
```

Add the new degree metadata in `lib/music.ts`:

```ts
'♯4': OTHER_SCALE_TONE,
'♯4/♭5': INTERVAL_COLORS['5'],
```

```ts
'♯4': 'Augmented 4th',
'♯4/♭5': 'Augmented 4th / Diminished 5th',
```

- [ ] **Step 5: Remove the duplicate private display/legend helpers**

In `components/fingering-visualizer.tsx`, import:

```ts
emphasizedDegrees,
otherDegrees,
scaleDisplayName,
```

Replace `displayScaleName(scale)` with `scaleDisplayName(scale)` and delete the private `displayScaleName`, `EMPHASIZED`, `emphasizedDegrees`, and `otherDegrees` declarations at the bottom of the file.

- [ ] **Step 6: Run the scale and existing fingering checks**

Run:

```bash
rtk pnpm exec tsx --test tests/scales.test.ts tests/fingering.test.ts tests/fingering-ui.test.tsx
rtk pnpm typecheck
```

Expected: all selected tests PASS and TypeScript reports no errors.

- [ ] **Step 7: Commit**

```bash
rtk git add lib/scales.ts lib/music.ts components/fingering-visualizer.tsx tests/scales.test.ts
rtk git commit -m "feat: add practical major scale variants"
```

---

### Task 2: Hoist the musical context above every view

**Files:**
- Create: `components/musical-context-controls.tsx`
- Modify: `components/fretboard-lab.tsx:1-92`
- Modify: `components/fingering-visualizer.tsx:1-287`
- Modify: `components/caged-visualizer.tsx:18-46`
- Modify: `tests/shared-context.test.tsx:1-26`
- Modify: `tests/fingering-ui.test.tsx:9-20`
- Modify: `tests/scale-controls.test.tsx:7-25`

**Interfaces:**
- Produces: `MusicalContextControlsProps`
- Produces: `FingeringVisualizer({ root, scale })`
- Produces: `CagedVisualizer({ root, scale })`
- Consumes: `ScaleTemplate`, `ScaleFamily`, existing controlled selectors

- [ ] **Step 1: Write static integration expectations for one context and two current consumers**

Replace `tests/shared-context.test.tsx` with:

```tsx
import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { CagedVisualizer } from '../components/caged-visualizer'
import { FingeringVisualizer } from '../components/fingering-visualizer'
import { FretboardLab } from '../components/fretboard-lab'
import { scaleTemplateById } from '../lib/scales'

test('visualizers display the supplied shared root and scale without duplicate selectors', () => {
  const mixolydian = scaleTemplateById('mixolydian')!
  const caged = renderToStaticMarkup(<CagedVisualizer root={2} scale={mixolydian} />)
  const fingerings = renderToStaticMarkup(
    <FingeringVisualizer root={2} scale={mixolydian} />,
  )

  assert.match(caged, />D <span[^>]*>Mixolydian major</)
  assert.match(fingerings, />D <span[^>]*>Mixolydian major</)
  assert.doesNotMatch(caged, /Scale family/)
  assert.doesNotMatch(fingerings, /Scale family/)
})

test('the lab renders one context and keeps every geometry section visible', () => {
  const html = renderToStaticMarkup(<FretboardLab />)

  assert.equal(html.match(/Root note/g)?.length, 1)
  assert.equal(html.match(/Scale family/g)?.length, 1)
  assert.equal(html.match(/Variant/g)?.length, 1)
  assert.match(html, /Shared by every geometry map/)
  assert.match(html, /CAGED Scale Geometry/)
  assert.match(html, /Fingering Geometry/)
  assert.match(html, /href="#caged-scale-geometry"/)
  assert.match(html, /href="#fingering-geometry"/)
  assert.match(html, /href="#bi-diagonal-harmony"/)
})
```

Update the first `tests/fingering-ui.test.tsx` case to render:

```tsx
const html = renderToStaticMarkup(
  <FingeringVisualizer root={9} scale={scaleTemplateById('major')!} />,
)
```

Remove its `Scale family`, `Pentatonic`, and `Custom` assertions; keep the
geometry assertions. Replace the accessible-name expectation with:

```ts
assert.match(
  html,
  /Guitar fretboard showing A Natural major scale fingering geometry/,
)
```

Add a Major selector assertion in `tests/scale-controls.test.tsx`:

```tsx
const major = renderToStaticMarkup(
  <ScaleSelector
    family="major"
    templateId="mixolydian"
    onFamilyChange={() => {}}
    onTemplateChange={() => {}}
  />,
)
for (const variant of ['Natural', 'Lydian', 'Mixolydian', 'Harmonic Major']) {
  assert.match(major, new RegExp(`>${variant}<`))
}
```

- [ ] **Step 2: Run the focused UI tests and confirm prop/type failures**

Run:

```bash
rtk pnpm exec tsx --test tests/shared-context.test.tsx tests/fingering-ui.test.tsx tests/scale-controls.test.tsx
```

Expected: FAIL because visualizers do not accept `scale`, the context is still local, and the new section copy is absent.

- [ ] **Step 3: Create the controlled musical-context component**

Create `components/musical-context-controls.tsx` with:

```tsx
import { CustomScaleBuilder } from '@/components/custom-scale-builder'
import { ScaleSelector } from '@/components/scale-selector'
import { NOTE_NAMES } from '@/lib/music'
import type { ScaleFamily } from '@/lib/scales'
import { cn } from '@/lib/utils'

export type MusicalContextControlsProps = {
  root: number
  family: ScaleFamily
  templateId: string
  customSemitones: readonly number[]
  onRootChange: (root: number) => void
  onFamilyChange: (family: ScaleFamily) => void
  onTemplateChange: (templateId: string) => void
  onCustomChange: (semitones: number[]) => void
}

export function MusicalContextControls(props: MusicalContextControlsProps) {
  return (
    <section
      aria-labelledby="musical-context-title"
      className="rounded-2xl border border-border bg-card/70 p-4 shadow-xl sm:p-6"
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">
          Musical context
        </p>
        <h2
          id="musical-context-title"
          className="mt-1 text-2xl font-semibold tracking-tight text-foreground"
        >
          Choose one root and scale.
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Shared by every geometry map.
        </p>
      </div>

      <fieldset className="mt-5">
        <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Root note
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {NOTE_NAMES.map((name, index) => (
            <button
              key={name}
              type="button"
              onClick={() => props.onRootChange(index)}
              aria-pressed={props.root === index}
              className={cn(
                'min-h-11 min-w-11 rounded-lg px-3 font-mono text-sm font-medium transition-colors',
                props.root === index
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-accent',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5">
        <ScaleSelector
          family={props.family}
          templateId={props.templateId}
          onFamilyChange={props.onFamilyChange}
          onTemplateChange={props.onTemplateChange}
        />
        {props.family === 'custom' && (
          <CustomScaleBuilder
            selectedSemitones={props.customSemitones}
            onChange={props.onCustomChange}
          />
        )}
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Make `FretboardLab` the only scale-state owner**

At the top of `components/fretboard-lab.tsx`, import the new component and:

```ts
import {
  DEFAULT_CUSTOM_SEMITONES,
  MAJOR_SCALE,
  createCustomScaleTemplate,
  scaleTemplateById,
  scaleTemplatesForFamily,
  type ScaleFamily,
} from '@/lib/scales'
```

Inside `FretboardLab`, use:

```ts
const [root, setRoot] = useState(0)
const [family, setFamily] = useState<ScaleFamily>('major')
const [templateId, setTemplateId] = useState(MAJOR_SCALE.id)
const [customSemitones, setCustomSemitones] = useState<number[]>([
  ...DEFAULT_CUSTOM_SEMITONES,
])

const scale =
  family === 'custom'
    ? createCustomScaleTemplate(customSemitones)
    : (scaleTemplateById(templateId) ?? MAJOR_SCALE)

const selectFamily = (nextFamily: ScaleFamily) => {
  setFamily(nextFamily)
  const firstTemplate = scaleTemplatesForFamily(nextFamily)[0]
  if (firstTemplate) setTemplateId(firstTemplate.id)
}
```

Replace `SharedRootSelector` with:

```tsx
<MusicalContextControls
  root={root}
  family={family}
  templateId={templateId}
  customSemitones={customSemitones}
  onRootChange={setRoot}
  onFamilyChange={selectFamily}
  onTemplateChange={setTemplateId}
  onCustomChange={setCustomSemitones}
/>
```

Add this jump navigation immediately below it:

```tsx
<nav aria-label="Geometry views" className="mt-5 flex flex-wrap gap-2">
  {[
    ['#caged-scale-geometry', 'CAGED Scale Geometry'],
    ['#fingering-geometry', 'Fingering Geometry'],
    ['#bi-diagonal-harmony', 'Bi-diagonal Harmony'],
  ].map(([href, label]) => (
    <a
      key={href}
      href={href}
      className="min-h-11 rounded-lg border border-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {label}
    </a>
  ))}
</nav>
```

Rename the first two section IDs and labels to `caged-scale-geometry` /
`CAGED Scale Geometry` and `fingering-geometry` / `Fingering Geometry`.
Pass `scale={scale}` to both visualizers. Add the `bi-diagonal-harmony` jump
link now; Task 5 adds its matching section.

- [ ] **Step 5: Convert both current visualizers to required scale props**

Change the signatures to:

```ts
export function CagedVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
})
```

```ts
export function FingeringVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
})
```

In `FingeringVisualizer`, remove `family`, `templateId`, `customSemitones`,
`selectFamily`, `ScaleSelector`, and `CustomScaleBuilder`. Keep:

```ts
const scaleName = scaleDisplayName(scale)
```

In `CagedVisualizer`, replace the fixed `major` readout with:

```tsx
{noteName(root)} <span className="text-primary">{scaleDisplayName(scale)}</span>
```

Do not change CAGED notes yet; Task 3 changes the geometry.

- [ ] **Step 6: Run focused and full checks**

Run:

```bash
rtk pnpm exec tsx --test tests/shared-context.test.tsx tests/fingering-ui.test.tsx tests/scale-controls.test.tsx
rtk pnpm test
rtk pnpm typecheck
```

Expected: focused tests, full suite, and TypeScript all PASS.

- [ ] **Step 7: Commit**

```bash
rtk git add components/musical-context-controls.tsx components/fretboard-lab.tsx components/fingering-visualizer.tsx components/caged-visualizer.tsx tests/shared-context.test.tsx tests/fingering-ui.test.tsx tests/scale-controls.test.tsx
rtk git commit -m "feat: share scale context across geometry views"
```

---

### Task 3: Fill every CAGED window with the selected scale

**Files:**
- Create: `lib/caged-scale.ts`
- Create: `tests/caged-scale.test.ts`
- Modify: `components/fretboard.tsx:1-244`
- Modify: `components/caged-visualizer.tsx:1-190`
- Modify: `tests/shared-context.test.tsx`

**Interfaces:**
- Produces: `CagedScaleNote`
- Produces: `notesForCagedShape(shape, root, scale): CagedScaleNote[]`
- Consumes: `placeShape`, `shapeRegion`, `scaleToneOf`, `ScaleTemplate`

- [ ] **Step 1: Write pure CAGED-window tests**

Create `tests/caged-scale.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'
import { notesForCagedShape } from '../lib/caged-scale'
import { SHAPE_ORDER } from '../lib/music'
import { scaleTemplateById } from '../lib/scales'

test('every CAGED window contains only tones from the selected scale', () => {
  const lydian = scaleTemplateById('lydian')!
  const allowed = new Set(lydian.tones.map((tone) => tone.degree))

  for (const shape of SHAPE_ORDER) {
    const notes = notesForCagedShape(shape, 0, lydian)
    assert.ok(notes.length > 0, `${shape} window should contain notes`)
    assert.ok(notes.every((note) => allowed.has(note.degree)))
    assert.ok(notes.some((note) => note.degree === '♯4'), `${shape} should reveal ♯4`)
  }
})

test('CAGED windows reveal each approved Major characteristic tone', () => {
  const expected = {
    lydian: '♯4',
    mixolydian: '♭7',
    'harmonic-major': '♭6',
  } as const

  for (const [id, degree] of Object.entries(expected)) {
    const scale = scaleTemplateById(id)!
    for (const shape of SHAPE_ORDER) {
      assert.ok(
        notesForCagedShape(shape, 0, scale).some((note) => note.degree === degree),
        `${shape} ${id} window should contain ${degree}`,
      )
    }
  }
})

test('window bounds come from the positioned chord skeleton and span all strings', () => {
  const notes = notesForCagedShape('A', 0, scaleTemplateById('major')!)
  assert.deepEqual([...new Set(notes.map((note) => note.string))], [0, 1, 2, 3, 4, 5])
  assert.ok(notes.every((note) => note.fret >= 3 && note.fret <= 5))
})
```

- [ ] **Step 2: Run the CAGED test and confirm the missing-module failure**

Run:

```bash
rtk pnpm exec tsx --test tests/caged-scale.test.ts
```

Expected: FAIL because `lib/caged-scale.ts` does not exist.

- [ ] **Step 3: Implement the pure CAGED-window calculation**

Create `lib/caged-scale.ts`:

```ts
import {
  NUM_FRETS,
  OPEN_STRINGS,
  placeShape,
  shapeRegion,
  type ShapeId,
} from './music'
import { scaleToneOf, type ScaleDegree, type ScaleTemplate } from './scales'

export type CagedScaleNote = {
  shape: ShapeId
  string: number
  fret: number
  pitchClass: number
  degree: ScaleDegree
}

export function notesForCagedShape(
  shape: ShapeId,
  root: number,
  scale: ScaleTemplate,
): CagedScaleNote[] {
  const skeleton = placeShape(shape, root).filter((note) => note.fret <= NUM_FRETS)
  const region = shapeRegion(skeleton)
  if (!region) return []

  const notes: CagedScaleNote[] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (
      let fret = Math.max(0, region.minFret);
      fret <= Math.min(NUM_FRETS, region.maxFret);
      fret++
    ) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone) notes.push({ shape, string, fret, pitchClass, degree: tone.degree })
    }
  }
  return notes
}
```

- [ ] **Step 4: Generalize the CAGED SVG from major intervals to scale degrees**

In `components/fretboard.tsx`:

- add required prop `scale: ScaleTemplate`;
- rename the internal color mode from `'interval' | 'shape'` to
  `'degree' | 'shape'`;
- replace `PlacedNote` with `CagedScaleNote`;
- build `perShape` with `notesForCagedShape(id, root, scale)`;
- derive each outline region from those notes' fret bounds but always use all six strings;
- render degree labels directly;
- use `SCALE_DEGREE_COLORS[dot.degree]`;
- define root as `dot.degree === 'R'`;
- keep `fill="transparent"`, `strokeDasharray="4 4"`, and no
  `fillOpacity`.

The deduped map type becomes:

```ts
const dotMap = new Map<string, CagedScaleNote & { shapes: ShapeId[] }>()
```

The degree label becomes:

```ts
const label = labelMode === 'note' ? noteName(dot.pitchClass) : dot.degree
```

The scale-aware accessible wrapper becomes:

```tsx
<div
  className="w-full overflow-x-auto pb-2"
  role="img"
  aria-label={`Guitar fretboard showing ${noteName(root)} ${scaleDisplayName(scale)} in CAGED scale windows`}
>
```

- [ ] **Step 5: Pass the scale and render a dynamic legend**

In `components/caged-visualizer.tsx`, pass `scale={scale}` to `Fretboard`.
Rename its `ColorMode` value and segmented option from `interval` / `Interval`
to `degree` / `Degree`.
Replace the fixed interval legend branch with:

```tsx
{colorMode === 'degree' ? (
  <>
    {emphasizedDegrees(scale).map((degree) => (
      <LegendItem
        key={degree}
        color={SCALE_DEGREE_COLORS[degree]}
        label={SCALE_DEGREE_LABELS[degree]}
      />
    ))}
    {otherDegrees(scale).length > 0 && (
      <LegendItem
        color={SCALE_DEGREE_COLORS['2']}
        label={`Other scale tones · ${otherDegrees(scale).join(', ')}`}
      />
    )}
  </>
) : (
  SHAPE_ORDER.map((id) => (
    <LegendItem key={id} color={SHAPE_COLORS[id]} label={`${id} shape`} />
  ))
)}
```

Change the explanatory copy to:

```tsx
Five chord-rooted windows filled with the same selected scale.
```

- [ ] **Step 6: Assert unfilled outlines and scale-aware markup**

Add to `tests/shared-context.test.tsx`:

```tsx
test('CAGED renders selected scale tones inside unfilled dashed windows', () => {
  const html = renderToStaticMarkup(
    <CagedVisualizer root={0} scale={scaleTemplateById('lydian')!} />,
  )
  assert.match(html, /C Lydian major/)
  assert.match(html, />♯4</)
  assert.equal(html.match(/stroke-dasharray="4 4"/g)?.length, 5)
  assert.equal(html.match(/fill="transparent"/g)?.length, 5)
  assert.doesNotMatch(html, /fill-opacity/)
})
```

- [ ] **Step 7: Run CAGED, integration, type, and full tests**

Run:

```bash
rtk pnpm exec tsx --test tests/caged-scale.test.ts tests/shared-context.test.tsx
rtk pnpm test
rtk pnpm typecheck
```

Expected: all checks PASS.

- [ ] **Step 8: Commit**

```bash
rtk git add lib/caged-scale.ts components/fretboard.tsx components/caged-visualizer.tsx tests/caged-scale.test.ts tests/shared-context.test.tsx
rtk git commit -m "feat: fill CAGED windows with selected scales"
```

---

### Task 4: Compute deterministic bi-diagonal paths

**Files:**
- Create: `lib/bi-diagonal.ts`
- Create: `tests/bi-diagonal.test.ts`

**Interfaces:**
- Produces: `BiDiagonalDirection = 'nut' | 'body'`
- Produces: `BiDiagonalNode`
- Produces: `BiDiagonalResult`
- Produces: `computeBiDiagonal(root, anchorString, scale): BiDiagonalResult`
- Consumed by: Task 5

- [ ] **Step 1: Write direction, degree-order, anchor, and Custom tests**

Create `tests/bi-diagonal.test.ts`:

```ts
import assert from 'node:assert/strict'
import test from 'node:test'
import { computeBiDiagonal } from '../lib/bi-diagonal'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

test('both paths repeat R, third, fifth while moving in opposite fret directions', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('major')!)

  assert.equal(result.anchor.string, 2)
  assert.equal(result.anchor.degree, 'R')
  assert.deepEqual(
    result.nut.nodes.slice(0, 4).map((node) => node.degree),
    ['R', '3', '5', 'R'],
  )
  assert.deepEqual(
    result.body.nodes.slice(0, 4).map((node) => node.degree),
    ['R', '3', '5', 'R'],
  )
  assert.ok(
    result.nut.nodes.slice(1).every((node, index) => node.fret < result.nut.nodes[index].fret),
  )
  assert.ok(
    result.body.nodes
      .slice(1)
      .every((node, index) => node.fret > result.body.nodes[index].fret),
  )
})

test('the anchor control supports Low E, A, and D strings', () => {
  const scale = scaleTemplateById('mixolydian')!
  for (const string of [0, 1, 2]) {
    const result = computeBiDiagonal(7, string, scale)
    assert.equal(result.anchor.string, string)
    assert.equal(result.anchor.pitchClass, 7)
  }
})

test('altered templates preserve their structural third and fifth qualities', () => {
  const diminished = computeBiDiagonal(
    0,
    2,
    scaleTemplateById('half-diminished-pentatonic')!,
  )
  assert.deepEqual(diminished.structure, { third: '♭3', fifth: '♭5' })

  const augmented = computeBiDiagonal(
    0,
    2,
    scaleTemplateById('augmented-major-7-pentatonic')!,
  )
  assert.deepEqual(augmented.structure, { third: '3', fifth: '♯5' })
})

test('Custom formulas report missing structure without inventing degrees', () => {
  const result = computeBiDiagonal(0, 2, createCustomScaleTemplate([0, 2, 9]))
  assert.deepEqual(result.missing, ['third', 'fifth'])
  assert.ok(result.nut.nodes.some((node) => node.ghost === 'third'))
  assert.ok(result.nut.nodes.some((node) => node.ghost === 'fifth'))
  assert.ok(result.nut.nodes.every((node) => node.degree === 'R' || node.degree === null))
})

test('context notes belong to the selected scale but not its triad spine', () => {
  const result = computeBiDiagonal(0, 2, scaleTemplateById('lydian')!)
  assert.ok(result.context.some((note) => note.degree === '♯4'))
  assert.ok(result.context.every((note) => !['R', '3', '5'].includes(note.degree)))
})
```

- [ ] **Step 2: Run the focused test and confirm the missing-module failure**

Run:

```bash
rtk pnpm exec tsx --test tests/bi-diagonal.test.ts
```

Expected: FAIL because `lib/bi-diagonal.ts` does not exist.

- [ ] **Step 3: Implement anchor and candidate generation**

Create `lib/bi-diagonal.ts` with these public types and helpers:

```ts
import { FINGERING_FRETS } from './fingering'
import { OPEN_STRINGS } from './music'
import {
  scaleStructure,
  scaleToneOf,
  type ScaleDegree,
  type ScaleStructure,
  type ScaleTemplate,
} from './scales'

export type BiDiagonalDirection = 'nut' | 'body'
export type MissingStructure = 'third' | 'fifth'

export type BiDiagonalNode = {
  string: number
  fret: number
  pitchClass: number | null
  degree: ScaleDegree | null
  ghost: MissingStructure | null
}

export type BiDiagonalPath = {
  direction: BiDiagonalDirection
  nodes: BiDiagonalNode[]
}

export type BiDiagonalContextNote = BiDiagonalNode & {
  pitchClass: number
  degree: ScaleDegree
  ghost: null
}

export type BiDiagonalResult = {
  root: number
  anchorString: number
  anchor: BiDiagonalNode
  structure: ScaleStructure
  missing: MissingStructure[]
  nut: BiDiagonalPath
  body: BiDiagonalPath
  context: BiDiagonalContextNote[]
}

function positionsForDegree(
  root: number,
  degree: ScaleDegree,
  scale: ScaleTemplate,
): BiDiagonalNode[] {
  const nodes: BiDiagonalNode[] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = 0; fret <= FINGERING_FRETS; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone?.degree === degree) {
        nodes.push({ string, fret, pitchClass, degree, ghost: null })
      }
    }
  }
  return nodes
}

function middleRoot(root: number, anchorString: number): BiDiagonalNode {
  const base = ((root - OPEN_STRINGS[anchorString]) % 12 + 12) % 12
  const frets = [base, base + 12].filter((fret) => fret <= FINGERING_FRETS)
  const fret = frets.sort(
    (a, b) =>
      Math.abs(a - FINGERING_FRETS / 2) - Math.abs(b - FINGERING_FRETS / 2) ||
      a - b,
  )[0]
  return { string: anchorString, fret, pitchClass: root, degree: 'R', ghost: null }
}
```

- [ ] **Step 4: Implement monotonic path selection and ghost slots**

Continue `lib/bi-diagonal.ts` with:

```ts
function nextRealNode(
  current: BiDiagonalNode,
  candidates: readonly BiDiagonalNode[],
  direction: BiDiagonalDirection,
  used: ReadonlySet<string>,
): BiDiagonalNode | null {
  const sign = direction === 'nut' ? -1 : 1
  return (
    candidates
      .filter(
        (candidate) =>
          sign * (candidate.fret - current.fret) > 0 &&
          candidate.string !== current.string &&
          !used.has(`${candidate.string}:${candidate.fret}`),
      )
      .sort(
        (a, b) =>
          Math.abs(a.fret - current.fret) - Math.abs(b.fret - current.fret) ||
          Math.abs(a.string - current.string) - Math.abs(b.string - current.string) ||
          a.string - b.string,
      )[0] ?? null
  )
}

function ghostNode(
  current: BiDiagonalNode,
  direction: BiDiagonalDirection,
  ghost: MissingStructure,
): BiDiagonalNode | null {
  const fret = current.fret + (direction === 'nut' ? -2 : 2)
  if (fret < 0 || fret > FINGERING_FRETS) return null
  const string =
    current.string === OPEN_STRINGS.length - 1 ? current.string - 1 : current.string + 1
  return { string, fret, pitchClass: null, degree: null, ghost }
}

function computePath(
  root: number,
  scale: ScaleTemplate,
  anchor: BiDiagonalNode,
  structure: ScaleStructure,
  direction: BiDiagonalDirection,
): BiDiagonalPath {
  const cycle: Array<ScaleDegree | MissingStructure> = [
    structure.third ?? 'third',
    structure.fifth ?? 'fifth',
    'R',
    structure.third ?? 'third',
    structure.fifth ?? 'fifth',
    'R',
  ]
  const nodes = [anchor]
  const used = new Set([`${anchor.string}:${anchor.fret}`])

  for (const target of cycle) {
    const current = nodes[nodes.length - 1]
    const next =
      target === 'third' || target === 'fifth'
        ? ghostNode(current, direction, target)
        : nextRealNode(current, positionsForDegree(root, target, scale), direction, used)
    if (!next) break
    nodes.push(next)
    used.add(`${next.string}:${next.fret}`)
  }
  return { direction, nodes }
}
```

- [ ] **Step 5: Implement the public result and quiet context notes**

Finish `lib/bi-diagonal.ts`:

```ts
export function computeBiDiagonal(
  root: number,
  anchorString: number,
  scale: ScaleTemplate,
): BiDiagonalResult {
  const anchor = middleRoot(root, anchorString)
  const structure = scaleStructure(scale)
  const missing: MissingStructure[] = []
  if (!structure.third) missing.push('third')
  if (!structure.fifth) missing.push('fifth')

  const structural = new Set<ScaleDegree>([
    'R',
    ...(structure.third ? [structure.third] : []),
    ...(structure.fifth ? [structure.fifth] : []),
  ])
  const context: BiDiagonalResult['context'] = []
  for (let string = 0; string < OPEN_STRINGS.length; string++) {
    for (let fret = 0; fret <= FINGERING_FRETS; fret++) {
      const pitchClass = (OPEN_STRINGS[string] + fret) % 12
      const tone = scaleToneOf(pitchClass, root, scale)
      if (tone && !structural.has(tone.degree)) {
        context.push({
          string,
          fret,
          pitchClass,
          degree: tone.degree,
          ghost: null,
        })
      }
    }
  }

  return {
    root,
    anchorString,
    anchor,
    structure,
    missing,
    nut: computePath(root, scale, anchor, structure, 'nut'),
    body: computePath(root, scale, anchor, structure, 'body'),
    context,
  }
}
```

- [ ] **Step 6: Run focused tests and adjust only deterministic tie-breaking if a fixture exposes a boundary**

Run:

```bash
rtk pnpm exec tsx --test tests/bi-diagonal.test.ts
rtk pnpm typecheck
```

Expected: all five tests PASS and TypeScript reports no errors. If a path stops
before four nodes, the test remains red and Task 4 is not complete.

- [ ] **Step 7: Commit**

```bash
rtk git add lib/bi-diagonal.ts tests/bi-diagonal.test.ts
rtk git commit -m "feat: compute directional triad paths"
```

---

### Task 5: Render Bi-diagonal Harmony and complete the stacked page

**Files:**
- Create: `components/bi-diagonal-visualizer.tsx`
- Create: `components/bi-diagonal-fretboard.tsx`
- Modify: `components/fretboard-lab.tsx`
- Modify: `src/App.tsx:21-33`
- Modify: `tests/shared-context.test.tsx`
- Create: `tests/bi-diagonal-ui.test.tsx`
- Modify: `tests/page.test.tsx`

**Interfaces:**
- Produces: `BiDiagonalVisualizer({ root, scale })`
- Produces: `BiDiagonalFretboard({ result, scale, labelMode })`
- Consumes: `computeBiDiagonal`, anchor constants, shared degree colors/labels

- [ ] **Step 1: Write server-rendered UI expectations**

Create `tests/bi-diagonal-ui.test.tsx`:

```tsx
import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BiDiagonalVisualizer } from '../components/bi-diagonal-visualizer'
import { createCustomScaleTemplate, scaleTemplateById } from '../lib/scales'

test('bi-diagonal renders both named directions and quiet Lydian context', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer root={0} scale={scaleTemplateById('lydian')!} />,
  )

  assert.match(html, /C Lydian major/)
  assert.match(html, /Toward nut · lower frets/)
  assert.match(html, /Toward body · higher notes/)
  assert.match(html, />♯4</)
  assert.match(html, /marker-end="url\(#nut-arrow\)"/)
  assert.match(html, /marker-end="url\(#body-arrow\)"/)
  assert.match(html, /Guitar fretboard showing C Lydian major bi-diagonal harmony/)
})

test('bi-diagonal exposes Low E, A, and D root anchors', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer root={0} scale={scaleTemplateById('major')!} />,
  )
  for (const label of ['Low E', 'A', 'D']) assert.match(html, new RegExp(`>${label}<`))
})

test('Custom missing structure is visible and never mislabeled as a selected tone', () => {
  const html = renderToStaticMarkup(
    <BiDiagonalVisualizer
      root={0}
      scale={createCustomScaleTemplate([0, 2, 9])}
    />,
  )
  assert.match(html, /Add a third/)
  assert.match(html, /Add a fifth/)
  assert.match(html, />3\?</)
  assert.match(html, />5\?</)
})
```

Extend the lab test in `tests/shared-context.test.tsx`:

```ts
assert.match(html, /id="caged-scale-geometry"/)
assert.match(html, /id="fingering-geometry"/)
assert.match(html, /id="bi-diagonal-harmony"/)
assert.match(html, /Bi-diagonal Harmony/)
```

Add to `tests/page.test.tsx`:

```ts
assert.match(
  html,
  /Choose one root and scale, then see it through CAGED windows, playable fingerings, and two R–3–5 directions across the neck/,
)
```

- [ ] **Step 2: Run the UI tests and confirm the missing-component failure**

Run:

```bash
rtk pnpm exec tsx --test tests/bi-diagonal-ui.test.tsx tests/shared-context.test.tsx tests/page.test.tsx
```

Expected: FAIL because `BiDiagonalVisualizer` and its section do not exist.

- [ ] **Step 3: Create the visualizer shell and local controls**

Create `components/bi-diagonal-visualizer.tsx` with:

```tsx
import { useState } from 'react'
import {
  BiDiagonalFretboard,
  type BiDiagonalLabelMode,
} from '@/components/bi-diagonal-fretboard'
import { computeBiDiagonal } from '@/lib/bi-diagonal'
import { ANCHOR_LABELS, ANCHOR_STRINGS } from '@/lib/fingering'
import { noteName } from '@/lib/music'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'
import { cn } from '@/lib/utils'

export function BiDiagonalVisualizer({
  root,
  scale,
}: {
  root: number
  scale: ScaleTemplate
}) {
  const [anchorString, setAnchorString] = useState(2)
  const [labelMode, setLabelMode] = useState<BiDiagonalLabelMode>('degree')
  const result = computeBiDiagonal(root, anchorString, scale)
  const scaleName = scaleDisplayName(scale)

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Now viewing
          </p>
          <h3 className="mt-1 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {noteName(root)} <span className="text-primary">{scaleName}</span>
          </h3>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
          Follow the R–3–5 spine toward the nut or toward higher notes while the
          rest of the selected scale stays quietly visible.
        </p>
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Root anchor
          </legend>
          <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
            {ANCHOR_STRINGS.map((string) => (
              <button
                key={string}
                type="button"
                onClick={() => setAnchorString(string)}
                aria-pressed={anchorString === string}
                className={cn(
                  'min-h-9 flex-1 rounded-md px-3 text-sm font-medium',
                  anchorString === string
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {ANCHOR_LABELS[string]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Labels
          </legend>
          <div className="inline-flex w-full rounded-lg border border-border bg-secondary p-1">
            {(['degree', 'note'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLabelMode(mode)}
                aria-pressed={labelMode === mode}
                className={cn(
                  'min-h-9 flex-1 rounded-md px-3 text-sm font-medium capitalize',
                  labelMode === mode
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {mode === 'degree' ? 'Degrees' : 'Notes'}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <BiDiagonalFretboard result={result} scale={scale} labelMode={labelMode} />
    </div>
  )
}
```

- [ ] **Step 4: Render the fretboard, quiet context, two polylines, arrows, and ghost nodes**

Create `components/bi-diagonal-fretboard.tsx`:

```tsx
import type { BiDiagonalResult } from '@/lib/bi-diagonal'
import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  OPEN_STRINGS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  noteName,
} from '@/lib/music'
import { scaleDisplayName, type ScaleTemplate } from '@/lib/scales'

export type BiDiagonalLabelMode = 'degree' | 'note'

const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_FRETS = 18
const WIDTH = BOARD_LEFT + NUM_FRETS * FRET_W + 24
const HEIGHT = TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 70
const stringY = (string: number) =>
  TOP + (OPEN_STRINGS.length - 1 - string) * STRING_GAP
const fretWireX = (fret: number) => BOARD_LEFT + fret * FRET_W
const noteX = (fret: number) => BOARD_LEFT + (fret - 0.5) * FRET_W

export function BiDiagonalFretboard({
  result,
  scale,
  labelMode,
}: {
  result: BiDiagonalResult
  scale: ScaleTemplate
  labelMode: BiDiagonalLabelMode
}) {
  const labelFor = (node: (typeof result.nut.nodes)[number]) =>
    node.ghost
      ? node.ghost === 'third' ? '3?' : '5?'
      : labelMode === 'note' && node.pitchClass !== null
        ? noteName(node.pitchClass)
        : node.degree
  const points = (nodes: typeof result.nut.nodes) =>
    nodes.map((node) => `${noteX(node.fret)},${stringY(node.string)}`).join(' ')

  return (
    <>
      <div className="mb-3 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>Toward nut · lower frets</span>
        <span>Toward body · higher notes</span>
      </div>
      {result.missing.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2" role="status">
          {result.missing.map((missing) => (
            <span
              key={missing}
              className="rounded-md border border-dashed border-border px-2 py-1 text-xs text-muted-foreground"
            >
              Add a {missing}
            </span>
          ))}
        </div>
      )}
      <div
        className="w-full overflow-x-auto pb-2"
        role="img"
        aria-label={`Guitar fretboard showing ${noteName(result.root)} ${scaleDisplayName(scale)} bi-diagonal harmony`}
      >
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT}>
          <defs>
            {(['nut', 'body'] as const).map((direction) => (
              <marker
                key={direction}
                id={`${direction}-arrow`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill={direction === 'nut' ? '#ffad45' : '#4db5ed'} />
              </marker>
            ))}
          </defs>

          <rect
            x={BOARD_LEFT}
            y={TOP - 18}
            width={NUM_FRETS * FRET_W}
            height={(OPEN_STRINGS.length - 1) * STRING_GAP + 36}
            rx={6}
            fill="oklch(0.235 0.012 260)"
            stroke="oklch(1 0 0 / 8%)"
          />

          {FRET_MARKERS.filter((fret) => fret <= NUM_FRETS).map((fret) => (
            <circle
              key={`marker-${fret}`}
              cx={noteX(fret)}
              cy={TOP + ((OPEN_STRINGS.length - 1) * STRING_GAP) / 2}
              r={7}
              fill="oklch(1 0 0 / 9%)"
            />
          ))}
          {DOUBLE_MARKERS.filter((fret) => fret <= NUM_FRETS).map((fret) => (
            <g key={`double-marker-${fret}`}>
              <circle
                cx={noteX(fret)}
                cy={TOP + STRING_GAP}
                r={7}
                fill="oklch(1 0 0 / 12%)"
              />
              <circle
                cx={noteX(fret)}
                cy={TOP + STRING_GAP * 3}
                r={7}
                fill="oklch(1 0 0 / 12%)"
              />
            </g>
          ))}

          {Array.from({ length: NUM_FRETS + 1 }).map((_, fret) => (
            <line
              key={`fret-${fret}`}
              x1={fretWireX(fret)}
              y1={TOP - 18}
              x2={fretWireX(fret)}
              y2={TOP + (OPEN_STRINGS.length - 1) * STRING_GAP + 18}
              stroke={fret === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'}
              strokeWidth={fret === 0 ? 6 : 2}
              strokeLinecap="round"
            />
          ))}

          {OPEN_STRINGS.map((_, string) => (
            <g key={`string-${string}`}>
              <line
                x1={BOARD_LEFT}
                y1={stringY(string)}
                x2={fretWireX(NUM_FRETS)}
                y2={stringY(string)}
                stroke="oklch(0.72 0.01 260)"
                strokeWidth={0.8 + string * 0.55}
              />
              <text
                x={14}
                y={stringY(string) + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fill="oklch(0.6 0.01 260)"
              >
                {STRING_LABELS[string]}
              </text>
            </g>
          ))}

          {Array.from({ length: NUM_FRETS }).map((_, index) => {
            const fret = index + 1
            return (
              <text
                key={`fret-number-${fret}`}
                x={noteX(fret)}
                y={HEIGHT - 14}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fill="oklch(0.55 0.01 260)"
              >
                {fret}
              </text>
            )
          })}

          {result.context.map((node) => (
            <g key={`context-${node.string}-${node.fret}`} opacity={0.38}>
              <circle
                cx={noteX(node.fret)}
                cy={stringY(node.string)}
                r={10}
                fill={SCALE_DEGREE_COLORS[node.degree!]}
              />
              <text
                x={noteX(node.fret)}
                y={stringY(node.string) + 3}
                textAnchor="middle"
                fontSize={9}
                fill="oklch(0.18 0.02 60)"
              >
                {labelFor(node)}
              </text>
            </g>
          ))}

          <polyline
            points={points(result.nut.nodes)}
            fill="none"
            stroke="#ffad45"
            strokeWidth={2.5}
            strokeDasharray="6 5"
            markerEnd="url(#nut-arrow)"
          />
          <polyline
            points={points(result.body.nodes)}
            fill="none"
            stroke="#4db5ed"
            strokeWidth={2.5}
            strokeDasharray="6 5"
            markerEnd="url(#body-arrow)"
          />

          {[...result.nut.nodes, ...result.body.nodes]
            .filter(
              (node, index, nodes) =>
                nodes.findIndex(
                  (candidate) =>
                    candidate.string === node.string &&
                    candidate.fret === node.fret &&
                    candidate.degree === node.degree &&
                    candidate.ghost === node.ghost,
                ) === index,
            )
            .map((node) => (
              <g key={`spine-${node.string}-${node.fret}-${node.degree ?? node.ghost}`}>
                <circle
                  cx={noteX(node.fret)}
                  cy={stringY(node.string)}
                  r={15}
                  fill={node.ghost ? 'transparent' : SCALE_DEGREE_COLORS[node.degree!]}
                  stroke={node.ghost ? 'oklch(0.7 0.01 260)' : 'oklch(0.16 0.008 260)'}
                  strokeWidth={node.ghost ? 2 : 1.5}
                  strokeDasharray={node.ghost ? '4 3' : undefined}
                />
                <text
                  x={noteX(node.fret)}
                  y={stringY(node.string) + 4}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill={node.ghost ? 'oklch(0.75 0.01 260)' : 'oklch(0.18 0.02 60)'}
                >
                  {labelFor(node)}
                </text>
              </g>
            ))}
        </svg>
      </div>
    </>
  )
}
```

- [ ] **Step 5: Add the always-visible third section**

Import `BiDiagonalVisualizer` in `components/fretboard-lab.tsx` and append:

```tsx
<section
  id="bi-diagonal-harmony"
  className="scroll-mt-20 border-t border-border py-14 sm:py-20"
>
  <SectionHeader
    label="Bi-diagonal Harmony"
    title="One triad spine. Two directions."
    description="Anchor one root and see R–3–5 travel toward the nut and toward higher notes, with the selected scale held quietly in context."
  />
  <div className="mt-10">
    <BiDiagonalVisualizer root={root} scale={scale} />
  </div>
</section>
```

- [ ] **Step 6: Update the hero so it describes the complete tool**

In `src/App.tsx`, change the badge to:

```tsx
Fretboard geometry, visualized
```

Replace the hero description with:

```tsx
<p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
  Choose one root and scale, then see it through CAGED windows, playable
  fingerings, and two R–3–5 directions across the neck.
</p>
```

- [ ] **Step 7: Run focused, full, type, and production checks**

Run:

```bash
rtk pnpm exec tsx --test tests/bi-diagonal-ui.test.tsx tests/shared-context.test.tsx tests/page.test.tsx
rtk pnpm test
rtk pnpm typecheck
rtk pnpm build
rtk git diff --check
```

Expected: UI tests and full suite PASS, TypeScript reports no errors, Vite
builds `dist/`, and diff check prints nothing.

- [ ] **Step 8: Commit**

```bash
rtk git add components/bi-diagonal-visualizer.tsx components/bi-diagonal-fretboard.tsx components/fretboard-lab.tsx src/App.tsx tests/bi-diagonal-ui.test.tsx tests/shared-context.test.tsx tests/page.test.tsx
rtk git commit -m "feat: add bi-diagonal harmony view"
```

---

### Task 6: Verify the learning flow in the rendered app

**Files:**
- Modify only if runtime evidence exposes a defect:
  - `components/musical-context-controls.tsx`
  - `components/fretboard-lab.tsx`
  - `components/caged-visualizer.tsx`
  - `components/fingering-visualizer.tsx`
  - `components/bi-diagonal-visualizer.tsx`
  - `components/bi-diagonal-fretboard.tsx`
  - the directly corresponding test file

**Interfaces:**
- Consumes: completed three-view app
- Produces: verified responsive and restart-safe Vite experience

- [ ] **Step 1: Run the complete automated gate from a clean process**

Run:

```bash
rtk pnpm install --frozen-lockfile
rtk pnpm test
rtk pnpm typecheck
rtk pnpm build
rtk git diff --check
```

Expected: frozen install succeeds, all tests pass, TypeScript is clean, Vite
builds successfully, and diff check emits no output.

- [ ] **Step 2: Start Vite and request the real page**

Run in one terminal:

```bash
rtk pnpm dev
```

Expected: Vite reports `http://localhost:5173/`.

From another terminal:

```bash
rtk curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:5173/
```

Expected: `200`.

- [ ] **Step 3: Inspect the rendered desktop and narrow layouts**

Verify in the connected browser:

1. one root/family/variant context appears above the boards;
2. Natural, Lydian, Mixolydian, and Harmonic Major are legible without wrapping into ambiguous groups;
3. all three jump links land on visible sections;
4. CAGED shows five unfilled dashed windows and the selected characteristic tone;
5. Fingerings retain 2NPS/3NPS, compact positions, and Show All;
6. Bi-diagonal shows two arrowed paths, quiet context, and Low E/A/D anchors;
7. Custom formulas without third/fifth show ghost nodes and guidance;
8. every wide board scrolls horizontally on a narrow viewport;
9. keyboard focus and selected states remain visible.

- [ ] **Step 4: Verify HMR and the historical restart failure**

Make and immediately revert a harmless text change in one component while
Vite runs. Expected: Vite logs an HMR update and the page refreshes without a
full server restart.

Stop Vite, run `rtk pnpm dev` again, and repeat the HTTP request. Expected:
the second start is ready normally and returns `200` without deleting `.next`
or any cache.

- [ ] **Step 5: Fix only evidence-backed visual or accessibility defects**

For each defect:

1. add one failing assertion to the directly corresponding test;
2. run the focused test and observe failure;
3. apply the smallest component/CSS correction;
4. rerun the focused test and the complete automated gate.

Do not add new controls, animation, persistence, audio, or renderer
abstractions during this pass.

- [ ] **Step 6: Commit any runtime correction**

If Step 5 changed files:

```bash
rtk git add components/musical-context-controls.tsx components/fretboard-lab.tsx components/caged-visualizer.tsx components/fingering-visualizer.tsx components/bi-diagonal-visualizer.tsx components/bi-diagonal-fretboard.tsx tests/shared-context.test.tsx tests/fingering-ui.test.tsx tests/bi-diagonal-ui.test.tsx
rtk git commit -m "fix: polish shared scale perspectives"
```

If Step 5 found no defects, create no empty commit.

- [ ] **Step 7: Report final repository state**

Run:

```bash
rtk git status --short --branch
rtk git log -6 --oneline --decorate
```

Expected: no unstaged implementation changes and the task commits appear in
order.
