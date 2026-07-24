# Show All Dashed Outlines Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Render each major-scale fingering with CAGED's rounded, outline-only dashed shape region while Show All is active, without changing single-finger outlines.

**Architecture:** Derive a padded bounding rectangle from each fingering's note coordinates. Reuse the existing `showAll` prop to switch between CAGED-style rounded regions and the existing single-finger convex hull, then verify the rendered markup directly.

**Tech Stack:** React 19, TypeScript, SVG, Node test runner, `react-dom/server`, pnpm.

## Global Constraints

- Show All hulls use the existing finger colors and the exact `4 4` dash pattern.
- Show All regions use transparent interiors.
- Show All regions use `rx="16"`, `strokeWidth={1.5}`, and `strokeOpacity={0.5}`.
- Single-finger hulls remain solid.
- Note positions, note colors, labels, and fingering calculations do not change.
- Do not add state, dependencies, or shared abstractions.

---

### Task 1: CAGED-style Show All regions

**Files:**
- Modify: `tests/fingering-ui.test.tsx`
- Modify: `components/fingering-fretboard.tsx`

**Interfaces:**
- Consumes: `FingeringFretboard({ results, labelMode, showAll })`, `computeAllFingerings(root, anchorString)`, and `computeFingering(root, anchorString, startFinger)`.
- Produces: three rounded SVG regions with CAGED's fill and stroke treatment when `showAll` is `true`, and the existing convex hull otherwise.

- [ ] **Step 1: Write the failing rendered-markup test**

Add these imports to `tests/fingering-ui.test.tsx`:

```tsx
import { FingeringFretboard } from '../components/fingering-fretboard'
import { computeAllFingerings, computeFingering } from '../lib/fingering'
```

Append:

```tsx
test('Show All uses dashed outlines while a single fingering stays solid', () => {
  const showAll = renderToStaticMarkup(
    <FingeringFretboard
      results={computeAllFingerings(0, 0)}
      labelMode="degree"
      showAll
    />,
  )
  const single = renderToStaticMarkup(
    <FingeringFretboard
      results={[computeFingering(0, 0, 3)]}
      labelMode="degree"
      showAll={false}
    />,
  )

  assert.equal(showAll.match(/rx="16"/g)?.length, 3)
  assert.equal(showAll.match(/stroke-dasharray="4 4"/g)?.length, 3)
  assert.equal(showAll.match(/fill="transparent"/g)?.length, 3)
  assert.equal(showAll.match(/stroke-opacity="0.5"/g)?.length, 3)
  assert.doesNotMatch(showAll, /fill-opacity/)
  assert.doesNotMatch(showAll, /<polygon/)
  assert.match(single, /<polygon/)
  assert.doesNotMatch(single, /stroke-dasharray/)
  assert.doesNotMatch(single, /fill-opacity/)
})
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```bash
pnpm test
```

Expected: FAIL because Show All currently renders polygons rather than rounded CAGED-style regions.

- [ ] **Step 3: Render conditional CAGED-style regions**

Derive the padded region alongside each hull:

```tsx
const xs = pts.map((point) => point.x)
const ys = pts.map((point) => point.y)
const region = {
  x: Math.min(...xs) - 20,
  y: Math.min(...ys) - 20,
  width: Math.max(...xs) - Math.min(...xs) + 40,
  height: Math.max(...ys) - Math.min(...ys) + 40,
}
```

When `showAll` is true, render:

```tsx
<rect
  x={region.x}
  y={region.y}
  width={region.width}
  height={region.height}
  rx={16}
  fill="transparent"
  stroke={color}
  strokeOpacity={0.5}
  strokeWidth={1.5}
  strokeDasharray="4 4"
/>
```

Otherwise, keep the existing polygon or polyline hull unchanged.

- [ ] **Step 4: Verify GREEN and project health**

Run:

```bash
pnpm test
pnpm typecheck
pnpm build
git diff --check
```

Expected: all tests pass, TypeScript reports no errors, the production build succeeds, and the diff check produces no output.
