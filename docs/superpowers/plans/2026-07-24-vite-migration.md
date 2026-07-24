# Vite migration implementation plan

1. Add a failing shell test for the Vite HTML entry and update the page test to target `App`.
2. Install Vite, the React plugin, and local Geist font packages; remove Next.
3. Add `index.html`, `main.tsx`, and `vite.config.ts`.
4. Move the page and global CSS into `src`, update TypeScript and package scripts, and remove Next-only files/directives.
5. Run tests, typecheck, production build, and diff validation.
6. Start `pnpm dev`, request the real page, modify a harmless source comment, confirm a hot-update log, restore the comment, restart, and request the page again.
