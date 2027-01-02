/** Miniaturas: o formato de uma curva ou de uma tabela; vazia quando não há conteúdo. */
import { heatColor } from '@/components/HeatmapTable'

const W = 100, H = 40, PAD = 4
const SVG = { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', className: 'h-full w-full', 'aria-hidden': true } as const

export function CurveThumb({ points }: { points: [x: number, y: number][] | null }) {
  if (!points?.length) return null
  const xs = points.map(p => p[0]), ys = points.map(p => p[1])
  const span = (values: number[]) => [Math.min(...values), Math.max(...values) - Math.min(...values) || 1]
  const [x0, dx] = span(xs), [y0, dy] = span(ys)
  const path = points.map(([x, y]) => `${PAD + ((x - x0) / dx) * (W - 2 * PAD)},${H - PAD - ((y - y0) / dy) * (H - 2 * PAD)}`)
  return (
    <svg {...SVG}>
      <polyline points={path.join(' ')} fill="none" className="stroke-accent" strokeWidth={2} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Linha 0 em cima, como na tabela. */
export function GridThumb({ cells }: { cells: number[][] | null }) {
  if (!cells?.length) return null
  const all = cells.flat()
  const min = Math.min(...all), max = Math.max(...all)
  const h = H / cells.length
  return (
    <svg {...SVG}>
      {cells.map((row, r) => row.map((v, c) => (
        <rect key={`${r}:${c}`} x={(c * W) / row.length} y={r * h} width={W / row.length} height={h} fill={heatColor(v, min, max)} />
      )))}
    </svg>
  )
}
