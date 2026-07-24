# Shared Scale Perspectives Design

## Goal

Turn the current shared root into one shared musical context that drives three
simultaneously visible ways of assimilating fretboard geometry:

1. CAGED scale windows;
2. scale-appropriate fingerings;
3. two directional R–3–5 paths.

The selected root and scale must remain identical across all three views.
Each view keeps only the controls that change its own geometry.

## Product Structure

The page begins with one `Musical context` panel containing:

- root note;
- scale family;
- scale variant;
- the Custom formula builder when Custom is selected.

A compact `Jump to` navigation scrolls to:

- `CAGED Scale Geometry`;
- `Fingering Geometry`;
- `Bi-diagonal Harmony`.

The navigation does not hide, collapse, or unmount a visualization. All three
views remain stacked and visible so the user can demonstrate or compare them
without switching modes.

Changing the shared root or scale updates all three headings, legends, and
boards. View-local controls keep their current values.

## Shared State and Data Flow

`FretboardLab` owns:

- `root`;
- `family`;
- `templateId`;
- `customSemitones`.

It resolves those values into one `ScaleTemplate` and passes the same object
to `CagedVisualizer`, `FingeringVisualizer`, and `BiDiagonalVisualizer`.

`MusicalContextControls` is a controlled component. It renders the root,
family, variant, and Custom controls but does not own or duplicate musical
state.

State remains prop-driven. This feature does not add React Context, a global
store, URL serialization, or a visualization plugin system.

## Major Scale Variants

The Major family exposes four practical improvisation colors:

| Variant | Formula | Notes per string |
| --- | --- | --- |
| Natural | `R 2 3 4 5 6 7` | 3 |
| Lydian | `R 2 3 ♯4 5 6 7` | 3 |
| Mixolydian | `R 2 3 4 5 6 ♭7` | 3 |
| Harmonic Major | `R 2 3 4 5 ♭6 7` | 3 |

The existing Major template becomes Natural without changing its formula.
Minor, Pentatonic, and Custom retain their approved formulas and
scale-appropriate 2NPS/3NPS behavior.

`♯4` is added to the shared scale-degree type, labels, and colors. Predefined
templates keep exact spellings: Lydian uses `♯4` and half-diminished
pentatonic uses `♭5`. Because the Custom builder stores pitch classes, its
single six-semitone choice is labeled `♯4/♭5` rather than exposing two
duplicate controls. These degrees use the neutral scale-tone color unless a
view applies its own contextual emphasis.

## CAGED Scale Geometry

The C, A, G, E, and D chord shapes remain the structural skeleton for five
connected scale windows.

For each positioned shape:

1. place the existing movable chord voicing for the selected root;
2. derive its inclusive minimum and maximum fret bounds;
3. extend that fret window across all six strings;
4. include every fretboard note inside the window whose pitch belongs to the
   selected `ScaleTemplate`.

The five dashed outlines remain unfilled and keep their existing shape
colors. Overlapping notes collapse to one dot while retaining shape
membership for shape-color mode.

Scale-degree color mode emphasizes:

- root;
- the selected scale's third quality, `♭3` or `3`;
- the selected scale's fifth quality, `♯4/♭5`, `♭5`, `5`, `♯5`, or
  `♯5/♭6`.

All other selected tones use the quiet scale-tone color. Labels support notes
and scale degrees. Shape selection, Show All/Clear All, outline visibility,
and color-by-shape remain local CAGED controls.

Every predefined variant therefore changes the visible scale material. Major
variants retain the same R–3–5 skeleton but reveal their characteristic
`♯4`, `♭7`, or `♭6` tones.

## Fingering Geometry

The existing fingering geometry remains intact:

- Finger 1 follows the template's 2NPS or 3NPS value;
- Fingers 2 and 3 show compact scale positions;
- Show All overlays all three starting-finger geometries;
- root-on-string, starting finger, labels, and Show All remain local controls.

The family, variant, and Custom controls move out of
`FingeringVisualizer` and into `MusicalContextControls`.
`FingeringVisualizer` consumes the shared `ScaleTemplate` directly and does
not fall back to a locally selected scale.

## Bi-diagonal Harmony

Bi-diagonal Harmony teaches the structural R–3–5 relationship in two fret
directions from one selected root occurrence.

Its local root-anchor control offers:

- Low E;
- A;
- D.

Both paths are visible simultaneously:

1. **Toward the nut/headstock:** the path progresses toward lower fret
   numbers.
2. **Toward the body/bridge:** the path progresses toward higher fret numbers
   and higher notes.

The selected anchor is a visible occurrence of the shared root on the chosen
string. The geometry engine chooses the occurrence nearest the middle of the
rendered fret range so both directions have useful room whenever the
fretboard bounds permit it.

Each path repeats the selected scale's structural cycle:

`R → third → fifth → R`

The third is `♭3` or `3`; the fifth is `♯4/♭5`, `♭5`, `5`, `♯5`, or
`♯5/♭6`. The combined spelling applies only to the Custom pitch-class choice;
predefined Lydian `♯4` remains contextual rather than becoming a fifth.
Path nodes move monotonically in their named fret direction and stop at the
rendered board boundary. Direction labels and arrowheads make the two
movements explicit instead of relying on line angle alone.

The R–3–5 path is visually dominant. Every other selected scale tone remains
visible as smaller, lower-contrast context dots. This makes Natural,
Lydian, Mixolydian, and Harmonic Major visibly different while preserving the
same memorable triad spine.

## Custom Formula Behavior

CAGED and Fingering Geometry display every valid Custom formula normally.

Bi-diagonal Harmony never invents a structural tone. If Custom omits a third
or fifth:

- the available path nodes remain visible;
- the missing structural position appears as a ghost placeholder;
- a concise hint says `Add a third` or `Add a fifth`;
- contextual dots still show the selected Custom tones.

The existing requirement that Custom always contains root and at least one
non-root tone remains unchanged.

## Component and Module Boundaries

- `FretboardLab` owns shared state and composes the page.
- `MusicalContextControls` renders controlled musical-context inputs.
- `ScaleSelector` remains the controlled family/variant selector.
- `CustomScaleBuilder` remains the controlled formula editor.
- `lib/scales.ts` owns scale templates and formula helpers.
- `lib/music.ts` owns shared degree labels and colors.
- A pure CAGED helper computes scale notes inside positioned shape windows.
- `CagedVisualizer` owns CAGED-only controls.
- `Fretboard` renders the CAGED board from computed scale-window data.
- `FingeringVisualizer` owns fingering-only controls.
- `FingeringFretboard` remains the fingering renderer.
- A pure bi-diagonal helper computes the anchor, structural tones, directional
  paths, and missing-tone state.
- `BiDiagonalVisualizer` owns the anchor and label controls and renders the
  new board.

No generic renderer abstraction is introduced. The three views share musical
data and degree metadata, not a speculative component framework.

## Accessibility and Responsive Behavior

- Jump links use real anchors and visible focus styles.
- Root, family, variant, formula, shape, finger, anchor, and label controls
  remain real buttons or fieldsets with programmatic labels.
- Selected controls expose `aria-pressed`; switches expose
  `role="switch"` and `aria-checked`.
- Each board has a scale-specific accessible name.
- Direction meaning is communicated by text and arrowheads, not color alone.
- Ghost Custom placeholders include visible text and accessible descriptions.
- All three views remain visible at every breakpoint.
- Wide fretboards keep horizontal scrolling rather than compressing note
  geometry.

## Verification

Automated checks cover:

- exact formulas and 3NPS behavior for all four Major variants;
- `♯4` lookup and labeling plus the Custom `♯4/♭5` pitch-class choice;
- one shared context updating all three headings and accessible board names;
- the absence of duplicate family and variant selectors inside views;
- CAGED windows containing only selected scale tones;
- characteristic `♯4`, `♭7`, and `♭6` tones appearing in the appropriate
  CAGED windows;
- unchanged dashed, unfilled CAGED outlines;
- unchanged 2NPS/3NPS and compact fingering behavior;
- Low E, A, and D bi-diagonal anchors;
- structural R–third–fifth ordering in both fret directions;
- monotonically decreasing and increasing fret movement;
- quiet contextual tones belonging only to the selected template;
- Custom formulas with a missing third, missing fifth, or both;
- jump-link semantics, control labels, and minimum touch sizes.

The full test suite, TypeScript check, production build, two consecutive Vite
development-server starts, and real HTTP page responses must pass.

## Out of Scope

- Hiding views behind tabs or accordions;
- persisting or sharing the selected musical context by URL;
- audio playback or animated practice sequences;
- naming or saving Custom formulas;
- additional major modes beyond Natural, Lydian, Mixolydian, and Harmonic
  Major;
- descending classical melodic-minor behavior;
- a global store, plugin registry, or generic fretboard-renderer framework.
