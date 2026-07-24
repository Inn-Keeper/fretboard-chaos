# Shared musical context design

## Goal

Make the relationship between the chord and scale visualizations immediately
understandable without merging their controls or fretboards.

## Information architecture

The interactive portion of the page becomes a small Fretboard Lab with three
levels:

1. **Musical context:** one shared root selector.
2. **Chord Geometry — CAGED:** chord-shape-specific controls and fretboard.
3. **Scale Geometry:** scale-family, formula, fingering, and label controls with
   its own fretboard.

Both geometry sections remain visible and vertically stacked. This keeps the
current spacious learning flow and makes comparison possible without a view
switch.

## Shared root

- One root selector appears before the geometry sections.
- Changing it updates both fretboards.
- C is the initial shared root.
- The CAGED and scale cards keep their root readouts but no longer duplicate the
  root buttons.
- The shared control explicitly says that it drives both maps.

Only the root is shared. Scale family and variant remain inside Scale Geometry
because the current CAGED view visualizes a major chord and does not consume a
scale template.

## Component structure

`FretboardLab` is a small client component that owns the root state and composes:

- `SharedRootSelector`
- `CagedVisualizer`
- `FingeringVisualizer`

Both visualizers receive `root` as a controlled prop and retain their existing
local state for shapes, labels, outlines, scale family, formula, fingers, and
Show All.

No application-wide context, URL state, persistence, or state-management
dependency is introduced.

## Section labels

- The CAGED section is visibly labeled **Chord Geometry — CAGED**.
- The fingering section is visibly labeled **Scale Geometry**.
- Their existing explanatory headlines remain as supporting copy.

## Future view navigation

A top-level view switch is deferred until a third visualization is implemented.
The planned third perspective is a **Bi-diagonal R–3–5 map** showing root, third,
and fifth relationships in two diagonal directions.

Its exact note ordering, diagonal boundaries, overlap behavior, and interaction
with major/minor thirds require a separate design before implementation.

When that view exists, the lab can move from stacked sections to a state-
preserving switch such as:

`Chords · Scale shapes · R–3–5 diagonals · Compare`

## Verification

- The page renders exactly one root selector.
- Both visualizers receive the same selected root.
- Direct rendering of either visualizer with a supplied root remains possible.
- Existing CAGED and scale-specific controls remain intact.
- Existing geometry, footer, formulas, and tests remain unchanged.
