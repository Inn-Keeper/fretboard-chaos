# Show All dashed outlines design

## Goal

Make the major-scale fingering Show All view visually consistent with CAGED by
using dashed boundaries to distinguish overlapping geometries.

## Behavior

- Each starting-finger hull uses the existing finger color.
- Each Show All hull uses its finger color as a translucent fill at CAGED's
  `0.06` fill opacity.
- Show All uses the same rounded bounding regions as CAGED: `rx="16"`,
  `1.5`-pixel strokes at `0.5` opacity, and the `4 4` dash pattern.
- A single selected fingering keeps its existing solid outline.
- Note positions, note colors, labels, and fingering calculations do not
  change.

## Implementation

For each fingering, derive a padded rectangle from the minimum and maximum
note coordinates using the same 20-unit padding as CAGED. Render those rounded
regions only in Show All. Keep the existing convex hull polygon and polyline
fallback for single-finger mode. Reuse the existing `showAll` prop; do not add
state, dependencies, or shared abstractions.

## Verification

A server-rendered component test must confirm that Show All markup contains
three rounded regions with the CAGED fill, stroke, opacity, and dash values,
and no convex polygons. Single-finger markup must retain its polygon without
the conditional Show All attributes. The full test suite, TypeScript check,
and production build must continue to pass.
