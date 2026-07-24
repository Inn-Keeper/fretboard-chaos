# Footer Credits Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Dalton Castro's professional and band credits to the existing footer without changing the product hierarchy.

**Architecture:** Keep the footer inline in `app/page.tsx`. Add one server-rendered page test that verifies the exact credit text and URLs; do not introduce a component or dependency for a single static line.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Node test runner, `react-dom/server`, pnpm.

## Global Constraints

- Preserve the current footer description.
- Use `Developed by Dalton Castro · LinkedIn · GitHub · Ignited`.
- Link LinkedIn to `https://se.linkedin.com/in/dalton-castro-5a724963`.
- Link GitHub to `https://github.com/Inn-Keeper`.
- Link Ignited to `https://ignitedband.com`.
- External links open in a new tab with `rel="noreferrer"`.
- Add no icons, images, dependencies, or promotional section.

---

### Task 1: Footer credit line

**Files:**
- Create: `tests/page.test.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: the existing `Page()` server component.
- Produces: static footer markup containing the exact credit text and URLs.

- [ ] **Step 1: Write the failing rendered-page test**

Create `tests/page.test.tsx`:

```tsx
import assert from 'node:assert/strict'
import test from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Page from '../app/page'

test('the footer credits Dalton Castro and links his profiles and band', () => {
  const html = renderToStaticMarkup(<Page />)

  assert.match(html, /Developed by Dalton Castro/)
  assert.ok(html.includes('href="https://se.linkedin.com/in/dalton-castro-5a724963"'))
  assert.ok(html.includes('href="https://github.com/Inn-Keeper"'))
  assert.ok(html.includes('href="https://ignitedband.com"'))
})
```

- [ ] **Step 2: Run the suite and verify RED**

Run:

```bash
pnpm test
```

Expected: FAIL because the footer does not contain `Developed by Dalton Castro`.

- [ ] **Step 3: Add the credit line**

Keep the current footer description and add:

```tsx
<p className="text-center text-xs text-muted-foreground sm:text-left">
  Developed by Dalton Castro ·{' '}
  <a
    href="https://se.linkedin.com/in/dalton-castro-5a724963"
    target="_blank"
    rel="noreferrer"
    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
  >
    LinkedIn
  </a>{' '}
  ·{' '}
  <a
    href="https://github.com/Inn-Keeper"
    target="_blank"
    rel="noreferrer"
    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
  >
    GitHub
  </a>{' '}
  ·{' '}
  <a
    href="https://ignitedband.com"
    target="_blank"
    rel="noreferrer"
    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
  >
    Ignited
  </a>
</p>
```

- [ ] **Step 4: Verify project health**

Run:

```bash
pnpm test
pnpm typecheck
pnpm build
git diff --check
```

Expected: all tests pass, TypeScript reports no errors, the production build succeeds, and the diff check produces no output.
