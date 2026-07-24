# Show All dashed outlines design

## Goal

Make the major-scale fingering Show All view visually consistent with CAGED by
using dashed boundaries to distinguish overlapping geometries.

## Behavior

- Each starting-finger hull uses the existing finger color.
- Each Show All hull uses its finger color as a translucent fill at CAGED's
  `0.06` fill opacity.
- Hull strokes use CAGED's `4 4` dash pattern only while Show All is active.
- A single selected fingering keeps its existing solid outline.
- Note positions, note colors, labels, and fingering calculations do not
  change.

## Implementation

Apply the conditional dash pattern to both SVG outline variants in
`FingeringFretboard`: the polygon used for three or more hull points and the
polyline fallback used for smaller hulls. In Show All, fill each polygon with
its existing finger color at `0.06` opacity. Reuse the existing `showAll` prop;
do not add state, dependencies, or shared abstractions.

## Verification

A server-rendered component test must confirm that Show All markup contains
the `4 4` dash pattern and three `0.06` hull fills, while single-finger markup
contains neither conditional attribute. The full test suite, TypeScript check,
and production build must continue to pass.
