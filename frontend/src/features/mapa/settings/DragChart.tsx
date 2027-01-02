/** Gráfico de linha com pontos arrastáveis num eixo só. O valor é gravado ao soltar. */
import { useRef, useState } from 'react'

export interface Draft { index: number; value: number }
export type Point = [x: number, y: number]

interface Props {
  title:    string
  xUnit:    string
  yUnit:    string
  xDomain:  [number, number]
  yDomain:  [number, number]
  /** A linha e os pontos arrastáveis, com o arraste em curso aplicado. */
  shape:    (draft: Draft | null) => { line: Point[]; handles: Point[] }
  refLine?: Point[] | null
  axis:     'x' | 'y'
  step:     number
  disabled: boolean
  onCommit: (index: number, value: number) => void
}

const W = 480, H = 220, LEFT = 48, RIGHT = 14, TOP = 12, BOTTOM = 30
const ticks = ([min, max]: [number, number]) => Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4)

export function DragChart({ title, xUnit, yUnit, xDomain, yDomain, shape, refLine, axis, step, disabled, onCommit }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const { line, handles } = shape(draft)

  // Um valor inválido, fora da faixa, fica na borda em vez de sair do desenho.
  const within = (v: number, [min, max]: [number, number]) => Math.min(max, Math.max(min, v))
  const px = (x: number) => LEFT + ((within(x, xDomain) - xDomain[0]) / (xDomain[1] - xDomain[0])) * (W - LEFT - RIGHT)
  const py = (y: number) => H - BOTTOM - ((within(y, yDomain) - yDomain[0]) / (yDomain[1] - yDomain[0])) * (H - TOP - BOTTOM)
  const path = (points: Point[]) => points.map(([x, y]) => `${px(x)},${py(y)}`).join(' ')

  function valueAt(e: React.PointerEvent): number {
    const box = svg.current!.getBoundingClientRect()
    const [min, max] = axis === 'x' ? xDomain : yDomain
    const ratio = axis === 'x'
      ? (((e.clientX - box.left) / box.width) * W - LEFT) / (W - LEFT - RIGHT)
      : (H - BOTTOM - ((e.clientY - box.top) / box.height) * H) / (H - TOP - BOTTOM)
    const value = Math.min(max, Math.max(min, min + ratio * (max - min)))
    return Number((Math.round(value / step) * step).toFixed(1))
  }

  return (
    <figure className="w-full max-w-[40rem]">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="w-full select-none">
        {ticks(yDomain).map(y => (
          <g key={y}>
            <line x1={LEFT} x2={W - RIGHT} y1={py(y)} y2={py(y)} className="stroke-gray-800" />
            <text x={LEFT - 6} y={py(y) + 4} textAnchor="end" className="fill-gray-500 text-[12px]">{Math.round(y)}</text>
          </g>
        ))}
        {ticks(xDomain).map(x => (
          <text key={x} x={px(x)} y={H - 10} textAnchor="middle" className="fill-gray-500 text-[12px]">{Math.round(x)}</text>
        ))}
        <text x={W - RIGHT} y={TOP} textAnchor="end" className="fill-gray-500 text-[11px]">{yUnit} × {xUnit}</text>
        {refLine && <polyline points={path(refLine)} fill="none" strokeDasharray="6 4" className="stroke-gray-500" strokeWidth={1.5} />}
        <polyline points={path(line)} fill="none" className="stroke-accent" strokeWidth={2.5} />
        {handles.map(([x, y], index) => (
          <g key={index}>
            <circle cx={px(x)} cy={py(y)} r={6} className="fill-accent" />
            {!disabled && (
              // Área de toque maior que o ponto.
              <circle
                data-testid={`handle-${index}`}
                cx={px(x)} cy={py(y)} r={22} fill="transparent"
                className={`touch-none ${axis === 'x' ? 'cursor-ew-resize' : 'cursor-ns-resize'}`}
                onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDraft({ index, value: axis === 'x' ? x : y }) }}
                onPointerMove={e => { if (draft?.index === index) setDraft({ index, value: valueAt(e) }) }}
                onPointerUp={() => { if (draft?.index === index) onCommit(index, draft.value); setDraft(null) }}
                onPointerCancel={() => setDraft(null)}
              />
            )}
          </g>
        ))}
      </svg>
    </figure>
  )
}
