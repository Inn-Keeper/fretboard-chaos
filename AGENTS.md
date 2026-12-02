# Fretboard Chaos

A responsive guitar practice app for exploring scales, fretboard geometry, and voice leading in standard tuning. Desktop and mobile browsers share one React and TypeScript application. Run pnpm commands from the repository root.

## Project structure

| Location | Responsibility |
| --- | --- |
| `index.html`, `main.tsx` | Vite entry point, app mounting, global styles, and analytics |
| `src/App.tsx` | App shell and hash navigation between Fretboard maps and Through changes |
| `src/index.css` | Tailwind theme, shared controls, focus styles, and motion preferences |
| `components/` | Practice views, SVG fretboards, selectors, and browser interactions. `fretboard-lab.tsx` owns the shared map context. `through-changes.tsx` owns progression practice and audio. |
| `lib/` | Music theory, scale templates, fret placement, fingering, and voice-leading calculations |
| `tests/` | Node test runner via tsx. Covers musical calculations and rendered React markup. |
| `public/` | Static icons, preview images, and other public assets |
| `docs/superpowers/` | Feature specs and implementation plans |

The `@/` import alias resolves from the repository root.

## Working principles

- Inspect the affected feature and its tests first. Follow its naming, imports, and styling conventions.
- Keep changes small, focused, and reviewable. Prefer simple control flow, small components, and existing patterns. Organize by feature as the code grows.
- Keep musical calculations in `lib/` and reuse them across views. Keep rendering, interaction state, and audio in the UI.
- Preserve type safety, keyboard access, responsive behavior, and reduced-motion support. Keep labels concise and diagrams readable at phone widths.
- Explain non-obvious decisions in comments and justify new production dependencies. Clarify requirements when ambiguity affects behavior.
- Keep secrets out of logs and version control.

## Verification

Run `pnpm typecheck`, `pnpm test`, and `pnpm build` from the root. Use `pnpm dev` for interactive checks. For changes to selectors, diagrams, or navigation, exercise the affected path at phone and desktop widths. For audio changes, check playback in a browser.

## Changelog

Record notable work in a dated entry in the root `CHANGELOG.md`, creating it with the first entry. Put the newest date first, group entries under Added, Changed, or Fixed as applicable, and preserve earlier history.

## Commits and handoff

Commit only when asked. Attribute commits and pull requests to the repository owner, and omit AI co-author trailers and generated-by footers. Summarize changed files, commands run, skipped or failing checks, and any remaining follow-up.
