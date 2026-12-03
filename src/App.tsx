import { useEffect, useState } from 'react'
import { FretboardLab } from '@/components/fretboard-lab'
import { FindByEar, type EarHandoff } from '@/components/find-by-ear'
import { ThroughChanges } from '@/components/through-changes'
import { cn } from '@/lib/utils'

type Page = 'maps' | 'changes' | 'ear'

function pageFromHash(): Page {
  const hash = typeof window === 'undefined' ? '' : window.location.hash
  if (hash === '#/through-changes') return 'changes'
  if (hash === '#/find-by-ear') return 'ear'
  return 'maps'
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [earHandoff, setEarHandoff] = useState<EarHandoff>()

  useEffect(() => {
    const syncPage = () => {
      const next = pageFromHash()
      if (next === 'maps') setEarHandoff(undefined)
      setPage(next)
    }
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
        className="sr-only fixed left-4 top-4 z-50 rounded-lg bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only"
      >
        Skip to main content
      </a>
      <header className={cn('border-b border-border bg-background/80 backdrop-blur-md', page === 'changes' && 'sticky top-0 z-10')}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <a href="#/maps" className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="" aria-hidden="true" className="h-8 w-8 rounded-lg" />
            <span className="text-base font-semibold tracking-tight text-foreground">
              Fretboard
            </span>
          </a>
          <nav
            aria-label="Primary navigation"
            className="inline-flex flex-wrap rounded-lg border border-border bg-secondary p-1"
          >
            {[
              { page: 'maps' as const, href: '#/maps', label: 'Fretboard maps' },
              {
                page: 'changes' as const,
                href: '#/through-changes',
                label: 'Through changes',
              },
              { page: 'ear' as const, href: '#/find-by-ear', label: 'Find by ear' },
            ].map((item) => (
              <a
                key={item.page}
                href={item.href}
                onClick={item.page === 'ear' ? () => setEarHandoff(undefined) : undefined}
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
        {page === 'maps' && <FretboardMaps />}
        {(page === 'changes' || (page === 'ear' && earHandoff)) && (
          <div hidden={page !== 'changes'}>
            <ThroughChanges active={page === 'changes'} onFindByEar={setEarHandoff} />
          </div>
        )}
        {page === 'ear' && <FindByEar key={earHandoff ? 'transition' : 'standalone'} handoff={earHandoff} />}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6">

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
      <header className="pt-5">
        <h1 className="text-2xl font-semibold">Fretboard maps</h1>
        <p className="mt-1 text-muted-foreground">Learn the neck. Make it move. Pick a key, then press Find to practice its chord tones or try Recall.</p>
      </header>
      <FretboardLab />
    </>
  )
}
