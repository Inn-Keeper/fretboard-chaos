# Vite migration design

## Goal

Replace the unnecessary Next.js shell with a static Vite + React application
without changing the product UI, music logic, shared-root work, tests, analytics,
or Vercel deployment target.

## Runtime

- Vite serves development with React Fast Refresh.
- Vite builds static production assets into `dist`.
- pnpm remains the package manager; this remains a single-package repository.
- React, TypeScript, Tailwind CSS, and the existing SVG visualizers remain.

## Shell replacement

- `index.html` owns title, description, viewport, theme color, and icons.
- `main.tsx` mounts the React application and production analytics.
- The current page moves to `src/App.tsx`.
- Global styles move to `src/index.css`.
- Geist Sans and Geist Mono are bundled through Fontsource instead of
  `next/font`.

## Removed Next surface

- Next dependency and scripts
- `app/layout.tsx`
- `next.config.mjs`
- `next-env.d.ts`
- Next-only metadata, font, and analytics imports
- Client-component directives that have no meaning outside Next

## Verification

- Existing component and theory tests remain green.
- TypeScript checks the Vite application and tests.
- Production build succeeds and emits `dist`.
- `pnpm dev` starts twice consecutively and serves `/` with HTTP 200.
- A source edit triggers Vite hot update without restarting the server.
