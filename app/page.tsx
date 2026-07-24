import { CagedVisualizer } from '@/components/caged-visualizer'
import { FingeringVisualizer } from '@/components/fingering-visualizer'

export default function Page() {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-mono text-sm font-bold text-primary-foreground">
              F
            </span>
            <span className="text-base font-semibold tracking-tight text-foreground">
              Fretboard
            </span>
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Hero */}
        <section className="py-12 sm:py-16">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            The CAGED system, visualized
          </p>
          <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Learn the whole fretboard, not just the first few frets.
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            Most guitarists get stuck near the nut. The CAGED system connects five familiar
            chord shapes into one map of the neck. Pick a chord and watch every shape light up
            in place.
          </p>
        </section>

        {/* Visualizer */}
        <CagedVisualizer />

        {/* Explainer */}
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

        {/* Fingering topology */}
        <section id="fingering" className="scroll-mt-20 border-t border-border py-14 sm:py-20">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            A second topology, in parallel to CAGED
          </p>
          <h2 className="max-w-3xl text-balance text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            One root, three fingers, three scale geometries.
          </h2>
          <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            CAGED maps chords to five fixed shapes. This view maps any selected scale around one
            anchored root instead. Follow a scale-appropriate notes-per-string path with the
            index, or use the middle and ring fingers to reveal two compact positions.
          </p>
          <div className="mt-10">
            <FingeringVisualizer />
          </div>
        </section>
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

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div>
      <span className="font-mono text-sm font-semibold text-primary">{n}</span>
      <h3 className="mt-3 text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">{body}</p>
    </div>
  )
}
