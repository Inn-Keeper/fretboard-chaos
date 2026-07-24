# Reusable scale templates implementation plan

**Goal:** Add reusable predefined and custom scale formulas while preserving the current fretboard interaction and visual language.

**Architecture:** Plain `ScaleTemplate` data drives a scale-agnostic fingering engine and fretboard. Small controlled selector and builder components feed the existing `FingeringVisualizer`; no context, dependency, or per-scale component layer is added.

**Tech stack:** TypeScript, React 19, Next.js 16, Node test runner, server-rendered component tests.

## Task 1: Scale template registry

**Files:**
- Create: `lib/scales.ts`
- Create: `tests/scales.test.ts`

1. Write failing tests for every approved predefined formula, family grouping, pitch-class lookup, custom-template ordering, and automatic 2NPS/3NPS choice.
2. Run `pnpm test` and confirm the new test fails because the module does not exist.
3. Implement the minimal template types, registry, lookup helpers, custom degree options, and custom-template factory.
4. Run `pnpm test` and confirm the scale tests pass.

## Task 2: Generic fingering engine

**Files:**
- Modify: `lib/fingering.ts`
- Modify: `tests/fingering.test.ts`

1. Add failing tests showing predefined 7-note scales use 3NPS, pentatonic scales use 2NPS, compact positions contain only template tones, and all produced frets stay on the rendered board.
2. Run the focused tests and confirm failure.
3. Make `computeFingering` and `computeAllFingerings` accept a scale template, keeping major as the default for backward compatibility.
4. Generalize notes-per-string generation and result metadata without branching on scale names.
5. Run the focused tests and the full suite.

## Task 3: Reusable scale controls

**Files:**
- Create: `components/scale-selector.tsx`
- Create: `components/custom-scale-builder.tsx`
- Create: `tests/scale-controls.test.tsx`

1. Add server-rendered tests for family/variant accessibility, formula chip labels, locked root, and live formula preview.
2. Run the focused test and confirm failure.
3. Implement small controlled components using native buttons and the existing `cn` helper.
4. Run the focused test and full suite.

## Task 4: Visualizer and fretboard integration

**Files:**
- Modify: `components/fingering-visualizer.tsx`
- Modify: `components/fingering-fretboard.tsx`
- Modify: `tests/fingering-ui.test.tsx`

1. Add failing UI tests for the default Major family, contextual variants, Custom builder, generic accessible board label, and scale-appropriate NPS copy.
2. Run the focused tests and confirm failure.
3. Compose the selector and builder into `FingeringVisualizer`, pass the active template through all computations, and derive the readout, description, legend, and direction copy from it.
4. Make degree colors and labels work with all approved scale degrees while preserving the established root/third/fifth emphasis.
5. Run focused and full tests.

## Task 5: Final verification

1. Run `pnpm test`.
2. Run `pnpm typecheck`.
3. Run `pnpm build`.
4. Run `git diff --check`.
5. Inspect the exact diff and confirm the existing footer work and concurrent user copy remain untouched.
