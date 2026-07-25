import { useEffect, useState } from 'react'
import { FretboardLab } from '@/components/fretboard-lab'
import { ThroughChanges } from '@/components/through-changes'
import { cn } from '@/lib/utils'

type Page = 'maps' | 'changes'

function pageFromHash(): Page {
  return typeof window !== 'undefined' &&
    window.location.hash === '#/through-changes'
    ? 'changes'
    : 'maps'
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash())
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main-content"
        className="sr-only fixed left-4 top-4 z-50 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <a href="#/maps" className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="" aria-hidden="true" className="h-8 w-8 rounded-lg" />
            <span className="text-base font-semibold tracking-tight text-foreground">
              Fretboard
            </span>
          </a>
          <nav
            aria-label="Primary navigation"
            className="inline-flex rounded-lg border border-border bg-secondary p-1"
          >
            {[
              { page: 'maps' as const, href: '#/maps', label: 'Fretboard maps' },
              {
                page: 'changes' as const,
                href: '#/through-changes',
                label: 'Through changes',
              },
            ].map((item) => (
              <a
                key={item.page}
                href={item.href}
                aria-current={page === item.page ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  page === item.page
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 sm:px-6 focus:outline-none">
        {page === 'changes' ? <ThroughChanges /> : <FretboardMaps />}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6">
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <p>Fretboard — an interactive way to kill the pain and play some music after all!</p>
          </div>
          <p className="text-center text-xs sm:text-left">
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
        </div>
      </footer>
    </div>
  )
}

function FretboardMaps() {
  return (
    <>
      <section className="py-6 sm:py-8">
        <h1 className="max-w-3xl text-balance text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl">
          Learn the whole fretboard, not just the first few frets.
        </h1>
        <p className="mt-2 max-w-3xl text-pretty text-base leading-relaxed text-muted-foreground">
          Choose one root and scale, then see it through CAGED windows, playable
          fingerings, two R–3–5 directions, and a compact recall exercise.
        </p>
        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          Fretboard geometry, visualized
        </p>
      </section>

      <FretboardLab />

      <section className="border-t border-border py-14 sm:py-20">
        <h2 className="text-balance text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Why CAGED works
        </h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <Step
            n="01"
            title="Five shapes you already know"
            body="C, A, G, E and D are open chords every beginner learns. Made movable, each one becomes a barre chord you can slide anywhere."
          />
          <Step
            n="02"
            title="They interlock"
            body="Play a chord in order up the neck and the shapes connect end to end — the top of one shape is the bottom of the next, covering all 12 frets."
          />
          <Step
            n="03"
            title="One chord, five windows"
            body="Because every shape spells the same chord, you can see the root, third and fifth repeat across the neck and start improvising anywhere."
          />
        </div>
      </section>
    </>
  )
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <span className="font-mono text-sm font-semibold text-primary">{n}</span>
      <h3 className="mt-3 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
