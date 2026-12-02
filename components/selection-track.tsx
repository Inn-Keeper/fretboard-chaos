import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function SelectionTrack({ children, className }: { children: ReactNode; className: string }) {
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const group = track.current
    if (!group) return
    const update = () => {
      const active = group.querySelector<HTMLButtonElement>(':scope > button[aria-pressed="true"]:not(:disabled)')
      group.toggleAttribute('data-highlight', Boolean(active?.offsetWidth))
      if (!active?.offsetWidth) return
      group.style.setProperty('--segment-x', active.offsetLeft + 'px')
      group.style.setProperty('--segment-y', active.offsetTop + 'px')
      group.style.setProperty('--segment-width', active.offsetWidth + 'px')
      group.style.setProperty('--segment-height', active.offsetHeight + 'px')
    }
    update()
    const observer = new ResizeObserver(update)
    for (const child of group.children) observer.observe(child)
    return () => observer.disconnect()
  }, [children])

  return <div ref={track} className={`selection-track ${className}`}>{children}</div>
}
