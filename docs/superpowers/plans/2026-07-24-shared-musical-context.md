# Shared musical context implementation plan

**Goal:** Give CAGED and Scale Geometry one shared root without coupling their view-specific controls.

**Architecture:** A small client `FretboardLab` owns root state and passes it to both existing visualizers. A reusable root selector renders once above two clearly labeled, stacked sections.

## Task 1: Controlled visualizers

1. Add failing server-rendered tests proving both visualizers accept and display a supplied root.
2. Change `CagedVisualizer` and `FingeringVisualizer` to receive `root` as a prop.
3. Remove their duplicate root-selector state and markup.
4. Run the focused tests.

## Task 2: Shared lab

1. Add failing tests for one shared root selector and both exact section labels.
2. Create `SharedRootSelector` and `FretboardLab`.
3. Move the existing geometry section framing into the lab and keep both boards stacked.
4. Render the lab from the page without altering the explainer or footer.
5. Run the focused and full tests.

## Task 3: Verification

1. Run `pnpm test`.
2. Run `pnpm typecheck`.
3. Run `pnpm build`.
4. Run `git diff --check`.
5. Request the production page and inspect the exact diff.
