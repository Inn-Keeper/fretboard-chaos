import { useState, type ReactNode } from 'react'

export function NeckViewport({ label, children }: { label: string; children: ReactNode }) {
  const [overview, setOverview] = useState(false)
  return (
    <div className="-mx-4 pb-2 sm:mx-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-4 text-sm sm:px-0 lg:hidden">
        <span>{overview ? 'Whole neck' : 'Scroll across the frets'}</span>
        <button type="button" aria-pressed={overview} onClick={() => setOverview(!overview)}
          className="compact-option rounded-md border border-border px-2">
          Whole-neck overview
        </button>
      </div>
      <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto">
        <div className={overview ? 'neck-overview' : 'min-w-[60rem] lg:min-w-0'} role="img" aria-label={label}>
          {children}
        </div>
      </div>
    </div>
  )
}
