import { useLayoutEffect, useRef } from 'react'

/** Animate the updated diagram without replacing focused cells or its scroll container. */
export function useBoardTransition(selection: string) {
  const board = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    const svg = board.current
    if (!svg?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animation = svg.animate([{ opacity: 0.7 }, { opacity: 1 }], {
      duration: 160,
      easing: 'ease-out',
    })
    return () => animation.cancel()
  }, [selection])
  return board
}
