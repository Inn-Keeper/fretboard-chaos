'use client'

import {
  DOUBLE_MARKERS,
  FRET_MARKERS,
  SCALE_DEGREE_COLORS,
  STRING_LABELS,
  noteName,
} from '@/lib/music'
import {
  FINGER_COLORS,
  FINGERING_FRETS,
  type FingeringResult,
  type FingerNote,
} from '@/lib/fingering'

type LabelMode = 'finger' | 'note' | 'degree'

type Props = {
  results: FingeringResult[]
  labelMode: LabelMode
  showAll: boolean
  scaleLabel?: string
}

// Shared board geometry (matches the CAGED board).
const BOARD_LEFT = 76
const FRET_W = 62
const STRING_GAP = 40
const TOP = 44
const NUM_STRINGS = 6
const WIDTH = BOARD_LEFT + FINGERING_FRETS * FRET_W + 24
const HEIGHT = TOP + (NUM_STRINGS - 1) * STRING_GAP + 56

const stringY = (s: number) => TOP + (NUM_STRINGS - 1 - s) * STRING_GAP
const fretWireX = (f: number) => BOARD_LEFT + f * FRET_W
const noteX = (f: number) => BOARD_LEFT + (f - 0.5) * FRET_W

type Pt = { x: number; y: number }

// Andrew's monotone-chain convex hull — the outer polygon of a scale position.
function convexHull(points: Pt[]): Pt[] {
  const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y)
  if (pts.length <= 2) return pts
  const cross = (o: Pt, a: Pt, b: Pt) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
  const lower: Pt[] = []
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0)
      lower.pop()
    lower.push(p)
  }
  const upper: Pt[] = []
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0)
      upper.pop()
    upper.push(p)
  }
  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

// A note in the deduped union across the drawn positions.
type UnionNote = FingerNote

export function FingeringFretboard({
  results,
  labelMode,
  showAll,
  scaleLabel = 'Major',
}: Props) {
  // Union of the notes across every drawn position, deduped by string+fret.
  const unionMap = new Map<string, UnionNote>()
  for (const r of results) {
    for (const n of r.notes) {
      const key = `${n.string}-${n.fret}`
      const existing = unionMap.get(key)
      // Keep the anchor flag if any position marks it as the anchor.
      if (!existing) unionMap.set(key, n)
      else if (n.isAnchor) unionMap.set(key, n)
    }
  }
  const unionNotes = [...unionMap.values()]

  // Per-position hulls (the "geometry figure" for each starting finger).
  const hulls = results.map((r) => {
    const pts: Pt[] = r.notes.map((n) => ({ x: noteX(n.fret), y: stringY(n.string) }))
    const xs = pts.map((point) => point.x)
    const ys = pts.map((point) => point.y)
    return {
      finger: r.startFinger,
      hull: convexHull(pts),
      region: {
        x: Math.min(...xs) - 20,
        y: Math.min(...ys) - 20,
        width: Math.max(...xs) - Math.min(...xs) + 40,
        height: Math.max(...ys) - Math.min(...ys) + 40,
      },
    }
  })

  // Single-position extras: direction arrow from the anchored root.
  const single = !showAll ? results[0] : null
  const arrow = (() => {
    if (!single) return null
    const anchorX = noteX(single.rootFret)
    const anchorYPix = stringY(single.anchorString)
    const dir = single.centroidFret >= single.rootFret ? 1 : -1
    return {
      fromX: anchorX + dir * 22,
      toX: anchorX + dir * 66,
      y: anchorYPix,
      show: Math.abs(single.centroidFret - single.rootFret) > 0.15,
    }
  })()

  return (
    <div
      className="w-full overflow-x-auto pb-2"
      role="img"
      aria-label={`Guitar fretboard showing ${noteName(results[0].root)} ${scaleLabel} scale fingering geometry`}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width={WIDTH}
        height={HEIGHT}
        className="min-w-[720px] max-w-none"
        style={{ width: WIDTH }}
      >
        <defs>
          <marker
            id="fingerArrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="oklch(0.98 0.01 90)" />
          </marker>
        </defs>

        {/* Fretboard surface */}
        <rect
          x={BOARD_LEFT}
          y={TOP - 18}
          width={FINGERING_FRETS * FRET_W}
          height={(NUM_STRINGS - 1) * STRING_GAP + 36}
          rx={6}
          fill="oklch(0.235 0.012 260)"
          stroke="oklch(1 0 0 / 8%)"
        />

        {/* Active hand-position window (single view only) */}
        {single && (
          <rect
            x={fretWireX(single.windowStart - 1)}
            y={TOP - 18}
            width={fretWireX(single.windowEnd) - fretWireX(single.windowStart - 1)}
            height={(NUM_STRINGS - 1) * STRING_GAP + 36}
            fill="oklch(0.8 0.15 68 / 6%)"
            stroke="oklch(0.8 0.15 68 / 25%)"
            strokeWidth={1}
          />
        )}

        {/* Inlay markers */}
        {FRET_MARKERS.filter((f) => f <= FINGERING_FRETS).map((f) => (
          <circle
            key={`m-${f}`}
            cx={noteX(f)}
            cy={TOP + ((NUM_STRINGS - 1) * STRING_GAP) / 2}
            r={7}
            fill="oklch(1 0 0 / 9%)"
          />
        ))}
        {DOUBLE_MARKERS.filter((f) => f <= FINGERING_FRETS).map((f) => (
          <g key={`dm-${f}`}>
            <circle cx={noteX(f)} cy={TOP + STRING_GAP} r={7} fill="oklch(1 0 0 / 12%)" />
            <circle cx={noteX(f)} cy={TOP + STRING_GAP * 3} r={7} fill="oklch(1 0 0 / 12%)" />
          </g>
        ))}

        {/* Fret wires */}
        {Array.from({ length: FINGERING_FRETS + 1 }).map((_, f) => (
          <line
            key={`fw-${f}`}
            x1={fretWireX(f)}
            y1={TOP - 18}
            x2={fretWireX(f)}
            y2={TOP + (NUM_STRINGS - 1) * STRING_GAP + 18}
            stroke={f === 0 ? 'oklch(0.9 0.01 260)' : 'oklch(0.5 0.01 260)'}
            strokeWidth={f === 0 ? 6 : 2}
            strokeLinecap="round"
          />
        ))}

        {/* Strings */}
        {Array.from({ length: NUM_STRINGS }).map((_, s) => (
          <g key={`str-${s}`}>
            <line
              x1={BOARD_LEFT}
              y1={stringY(s)}
              x2={fretWireX(FINGERING_FRETS)}
              y2={stringY(s)}
              stroke="oklch(0.72 0.01 260)"
              strokeWidth={0.8 + s * 0.55}
            />
            <text
              x={14}
              y={stringY(s) + 4}
              textAnchor="middle"
              className="font-mono"
              fontSize={12}
              fill="oklch(0.6 0.01 260)"
            >
              {STRING_LABELS[s]}
            </text>
          </g>
        ))}

        {/* Fret numbers */}
        {Array.from({ length: FINGERING_FRETS }).map((_, i) => {
          const f = i + 1
          return (
            <text
              key={`fn-${f}`}
              x={noteX(f)}
              y={HEIGHT - 14}
              textAnchor="middle"
              className="font-mono"
              fontSize={12}
              fill="oklch(0.55 0.01 260)"
            >
              {f}
            </text>
          )
        })}

        {/* Geometry figures: one convex hull per drawn position */}
        {hulls.map(({ finger, hull, region }) => {
          const color = showAll ? FINGER_COLORS[finger] : 'oklch(0.8 0.15 68)'
          const path = hull.map((p) => `${p.x},${p.y}`).join(' ')
          const topLeft = hull.reduce(
            (acc, p) => (p.y < acc.y || (p.y === acc.y && p.x < acc.x) ? p : acc),
            hull[0],
          )
          return (
            <g key={`hull-${finger}`}>
              {showAll ? (
                <rect
                  x={region.x}
                  y={region.y}
                  width={region.width}
                  height={region.height}
                  rx={16}
                  fill="transparent"
                  stroke={color}
                  strokeOpacity={0.5}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ) : hull.length >= 3 ? (
                <polygon
                  points={path}
                  fill="oklch(0.8 0.15 68 / 10%)"
                  stroke={color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              ) : (
                <polyline points={path} fill="none" stroke={color} strokeWidth={2} />
              )}
              {showAll && topLeft && (
                <g>
                  <circle cx={topLeft.x} cy={topLeft.y - 22} r={11} fill={color} />
                  <text
                    x={topLeft.x}
                    y={topLeft.y - 18}
                    textAnchor="middle"
                    className="font-mono"
                    fontSize={12}
                    fontWeight={700}
                    fill="oklch(0.16 0.02 60)"
                  >
                    {finger}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {/* Direction arrow from the anchored root (single view only) */}
        {arrow?.show && (
          <line
            x1={arrow.fromX}
            y1={arrow.y}
            x2={arrow.toX}
            y2={arrow.y}
            stroke="oklch(0.98 0.01 90)"
            strokeWidth={2.5}
            strokeLinecap="round"
            markerEnd="url(#fingerArrow)"
          />
        )}

        {/* Scale notes, with root, third, and fifth functions emphasized. */}
        {unionNotes.map((n) => {
          const cx = noteX(n.fret)
          const cy = stringY(n.string)
          const color = SCALE_DEGREE_COLORS[n.degree]
          const label =
            labelMode === 'note'
              ? noteName(n.pitchClass)
              : labelMode === 'degree'
                ? n.degree
                : String(n.finger)
          return (
            <g key={`n-${n.string}-${n.fret}`}>
              <circle
                cx={cx}
                cy={cy}
                r={15}
                fill={color}
                stroke={n.isAnchor ? 'oklch(0.98 0.01 90)' : 'oklch(0.16 0.008 260)'}
                strokeWidth={n.isAnchor ? 3 : 1.5}
              />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                className="font-mono"
                fontSize={12}
                fontWeight={600}
                fill="oklch(0.18 0.02 60)"
              >
                {label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
