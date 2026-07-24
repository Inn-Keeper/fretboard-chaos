# Reusable scale templates design

## Goal

Expand the fingering explorer from one major scale into a reusable scale
visualization system without turning the interface into a scale encyclopedia.
Predefined and user-built scales must drive the same geometry and rendering
components.

## Product structure

The visualizer adds two compact, contextual controls:

1. **Scale family:** Major, Minor, Pentatonic, or Custom.
2. **Variant:** options belonging only to the selected predefined family.

Selecting Custom replaces the variant control with an inline formula builder.
All existing root, anchor string, starting finger, label, Show All, legend,
board, and direction-card behavior remains in place.

## Scale template contract

Scale definitions are plain data, not one React component per scale:

```ts
export type ScaleFamily = 'major' | 'minor' | 'pentatonic' | 'custom'

export type ScaleTone = {
  semitones: number
  degree: string
}

export type ScaleTemplate = {
  id: string
  family: ScaleFamily
  label: string
  tones: readonly ScaleTone[]
  notesPerString: 2 | 3
}
```

`lib/scales.ts` owns this contract, the predefined registry, degree-name
metadata, and helpers for looking up a scale tone by pitch class.

The fingering engine accepts a `ScaleTemplate`. It does not branch on scale
names. A future visualization can consume the same template and computed
notes without duplicating theory data.

## Predefined templates

### Major

- Major: `1 2 3 4 5 6 7` — 3 notes per string.

### Minor

- Natural minor: `1 2 ♭3 4 5 ♭6 ♭7` — 3 notes per string.
- Harmonic minor: `1 2 ♭3 4 5 ♭6 7` — 3 notes per string.
- Melodic minor: `1 2 ♭3 4 5 6 7` — 3 notes per string. The static
  visualization uses the ascending/jazz form.

### Pentatonic

- Major pentatonic: `1 2 3 5 6` — 2 notes per string.
- Major-7 pentatonic: `1 2 3 5 7` — 2 notes per string.
- Minor-7 pentatonic: `1 ♭3 4 5 ♭7` — 2 notes per string.
- Minor-6 pentatonic: `1 ♭3 4 5 6` — 2 notes per string.
- Half-diminished pentatonic: `1 ♭2 ♭3 ♭5 ♭7` — 2 notes per string.
- Augmented-M7 pentatonic: `1 2 3 ♯5 7` — 2 notes per string.

## Custom formula builder

The Custom family displays toggle chips for:

`R · ♭2 · 2 · ♭3 · 3 · 4 · ♭5 · 5 · ♯5/♭6 · 6 · ♭7 · 7`

- Root is always selected and cannot be removed.
- At least one non-root tone must remain selected.
- The initial editable formula is major pentatonic.
- A live formula line displays the selected degrees in pitch order.
- Five tones or fewer use 2 notes per string.
- Six tones or more use 3 notes per string.
- The selected tones produce a runtime `ScaleTemplate`; geometry and rendering
  receive no custom-only branches.

## Geometry behavior

- Finger 1 uses the template's `notesPerString` value and begins on the
  selected anchored root.
- A 3NPS string uses fingers 1, a spacing-derived middle finger 2 or 3, and 4.
- A 2NPS string uses fingers 1 and 4.
- Fingers 2 and 3 keep their compact positional maps and include only tones
  belonging to the selected template.
- Show All overlays the same three geometries with the approved rounded,
  outline-only CAGED treatment.
- The anchored root remains outlined.

The result model uses a generic notes-per-string pattern plus an explicit
`notesPerString` value rather than scale-specific pattern names.

## Tone labels and colors

Degree labels come from the selected template, including flats and sharps.
Root, third-quality tones (`♭3` or `3`), and fifth-quality tones (`♭5`, `5`,
or `♯5`) retain the current amber, green, and blue emphasis. Other selected
tones use the neutral scale-tone color. Note-name and finger-number modes
continue to work.

The heading and supporting copy use the selected template label, such as
`A harmonic minor` or `C minor-6 pentatonic`. The legend lists only degrees
present in the selected template.

## Reusable component boundaries

- `ScaleSelector` is a controlled component for family and variant selection.
- `CustomScaleBuilder` is a controlled component that emits selected tones.
- `FingeringVisualizer` owns selection state and composes controls, geometry,
  and the board.
- `FingeringFretboard` remains a generic rendering view.

No global context, plugin registry, one-component-per-scale structure, or
renderer abstraction is added. When a second visualization exists, it can
accept the same `ScaleTemplate` and geometry result directly.

## Accessibility

- Scale-family, variant, and custom-tone controls use real buttons with
  `aria-pressed`.
- Root's locked state is visually and programmatically disabled in Custom.
- Custom formula changes remain visible as text and do not rely on color.
- Existing minimum touch sizes, focus behavior, and horizontal fretboard
  scrolling remain intact.

## Verification

Automated checks cover:

- every predefined template's exact semitone and degree formula;
- 3NPS for all seven-note templates and 2NPS for all pentatonic templates;
- all 12 roots and three anchor strings;
- anchored roots and finger assignments;
- custom-template construction, ordering, minimum-tone protection, and
  automatic 2NPS/3NPS choice;
- dynamic heading, selector, custom-builder, legend, and Show All markup;
- continued CAGED behavior.

The full test suite, TypeScript check, production build, and rendered page
response must pass.

## Out of scope

- Persisting or naming custom scales;
- sharing formulas by URL;
- user accounts or cloud storage;
- audio playback;
- descending classical melodic-minor behavior;
- a plugin or global visualization framework before a second view exists.
