# Show All dashed outlines design

## Goal

Make the major-scale fingering Show All view visually consistent with CAGED by
using dashed boundaries to distinguish overlapping geometries.

## Behavior

- Each starting-finger hull uses the existing finger color.
- Hull strokes use CAGED's `4 4` dash pattern only while Show All is active.
- A single selected fingering keeps its existing solid outline.
- Note positions, colors, labels, fills, and fingering calculations do not
  change.

## Implementation

Apply the conditional dash pattern to both SVG outline variants in
`FingeringFretboard`: the polygon used for three or more hull points and the
polyline fallback used for smaller hulls. Reuse the existing `showAll` prop;
do not add state, dependencies, or shared abstractions.

## Verification

A server-rendered component test must confirm that Show All markup contains
the `4 4` dash pattern and single-finger markup does not. The full test suite,
TypeScript check, and production build must continue to pass.
