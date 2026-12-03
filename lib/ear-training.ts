export const ASCENDING_INTERVALS = [
  'Minor second', 'Major second', 'Minor third', 'Major third',
  'Perfect fourth', 'Tritone', 'Perfect fifth', 'Minor sixth',
  'Major sixth', 'Minor seventh', 'Major seventh', 'Octave',
] as const

export function nextInterval(previous: number | null, random = Math.random()) {
  if (previous === null) return 1 + Math.floor(random * ASCENDING_INTERVALS.length)
  // Draw from eleven distances and skip the one just played.
  const distance = 1 + Math.floor(random * (ASCENDING_INTERVALS.length - 1))
  return distance >= previous ? distance + 1 : distance
}
