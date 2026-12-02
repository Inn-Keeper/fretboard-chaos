# Bi-diagonal String Coverage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make bi-diagonal paths climb strings without skipping or doubling back; the nut path covers every string up to high E.

**Architecture:** Replace the nearest-fret search in `lib/bi-diagonal.ts` with a string-ordered greedy step and an anchor choice that favours full nut coverage. The UI only has to render variable-length paths.

**Tech Stack:** TypeScript, React, node:test via tsx.

**Spec:** `docs/superpowers/specs/2026-12-02-bi-diagonal-string-coverage-design.md`

## Global Constraints

- Board range is `FINGERING_FRETS` (18). Strings 0 = low E … 5 = high E.
- Pitch rises on every real step (both directions).
- Frets never move against the direction; equal frets allowed; the G→B step (string 3→4) may move 1 fret against it.
- Nut path: next string only. Body path: next string preferred, same string otherwise. Never skip or return.
- Anchor: among root occurrences on the anchor string (f, f+12 ≤ 18), prefer the one whose nut path reaches string 5; otherwise nearest the board middle, lower fret on ties (today's rule).
- Ghost placeholders unchanged in meaning; they take the next string (same string at high E) two frets along the direction.
- Commits: short imperative subject, no AI attribution.

## Review Focus

- Anchor at fret 0 or 18 (e.g. E root on low E): nut path from fret 0 still climbs strings at fret 0 where possible; no negative frets. Covered by the invariant test.
- Custom scale missing a third or fifth: ghost nodes still appear and paths don't crash or loop. Existing ghost tests.
- Paths of 2 nodes and of 10+ nodes render arrows and labels correctly. Task 2 visual check.
- Locrian and altered (♭5/♯5) step intervals near 6–8 semitones still find next-string candidates. Invariant test covers all `SCALE_TEMPLATES`.
- Termination: body path must stop (no infinite search) when same-string candidates exceed fret 18. Invariant test runs every combo.

---

### Task 1: String-ordered paths

**Files:**
- Modify: `lib/bi-diagonal.ts` (`middleRoot`, `nextRealNodes`, `ghostNode`, `computePath`)
- Test: `tests/bi-diagonal.test.ts`

**Interfaces:**
- Produces: unchanged exports (`computeBiDiagonal`, `BiDiagonalResult`, `BiDiagonalPath.nodes` now variable length).

- [ ] **Step 1: Update and add tests** in `tests/bi-diagonal.test.ts`:
  - Replace the strict fret check in `both paths trace R, third, fifth…` and the loop body of `every real path step follows…` with the new invariants over all `SCALE_TEMPLATES` × roots 0–11 × `ANCHOR_STRINGS` (rename the latter to `paths climb strings in order and follow their fret direction`): for consecutive real nodes `a → b`: `b.string - a.string` ∈ {0, 1}; for nut, exactly 1; `absolutePitch(b) > absolutePitch(a)`; `sign * (b.fret - a.fret) >= (a.string === 3 && b.string === 4 ? -1 : 0)`.
  - `C major nut path from low E covers every string`: `computeBiDiagonal(0, 0, major).nut.nodes.map(n => [n.string, n.fret])` deep-equals `[[0,8],[1,7],[2,5],[3,5],[4,5],[5,3]]`.
  - `major nut paths reach high E from every anchor`: for roots 0–11 × anchors 0,1,2, last nut node has `string === 5`.
  - Keep the R/third/fifth order assertions and all ghost tests.

- [ ] **Step 2: Run** `pnpm exec tsx --test tests/bi-diagonal.test.ts`. Expected: new tests FAIL (current paths skip strings).

- [ ] **Step 3: Implement.** `computePath` becomes a greedy loop (no recursion, no six-step cap): cycle index advances R→third→fifth→R…; candidates for the next target come from string `s+1` (and, body only, string `s` when `s+1` gives none) within the global constraints, picking the lowest absolute pitch above the current one (within 12 semitones). Stop when no candidate exists or after placing a note on string 5 for the nut path; for body, continue on string 5 until frets run out. Missing third/fifth: use `ghostNode` with the new string rule, then continue from it as if it were the tone (its pitch = expected pitch of the missing degree's nearest variant, e.g. major 3rd / perfect 5th, for ordering only). `middleRoot` evaluates each occurrence's nut path and picks per the anchor rule.

- [ ] **Step 4: Run** `pnpm exec tsx --test tests/bi-diagonal.test.ts && pnpm typecheck`. Expected: PASS.

- [ ] **Step 5: Commit** `git commit -m "Climb bi-diagonal paths string by string"` (lib + test).

### Task 2: Render check and changelog

**Files:**
- Modify (only if needed): `components/bi-diagonal-fretboard.tsx`
- Modify: `CHANGELOG.md`
- Test: `tests/bi-diagonal-ui.test.tsx`

- [ ] **Step 1: Add test** `bi-diagonal renders every path node`: for C major from low E, the rendered markup contains one node element per path node (use the component's existing per-node attribute or add `data-path-node` to nodes) — 6 for the nut path.
- [ ] **Step 2: Run** `pnpm exec tsx --test tests/bi-diagonal-ui.test.tsx`. Expected: FAIL if the attribute is new, else PASS (then note it in the ledger).
- [ ] **Step 3: Fix** any rendering that assumed six nodes. Add CHANGELOG `#### Fixed` line under 2026-12-02: "Bi-diagonal paths climb the strings in order without skipping or doubling back, and the path toward the nut reaches the high E string."
- [ ] **Step 4: Run** `pnpm typecheck && pnpm test && pnpm build`, then check C, G and E major from each anchor at 1280px and 390px in `pnpm dev`: arrows, labels, ghost nodes.
- [ ] **Step 5: Commit** `git commit -m "Render variable-length bi-diagonal paths"`.
