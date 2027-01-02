/**
 * Gráfico de linha com pontos arrastáveis num eixo só, com a cara do gráfico 2D dos mapas 16×16
 * (`useMapChartOptions.ts`). O valor é gravado ao soltar.
 */
import { useEffect, useRef, useState } from 'react'

export interface Draft { index: number; value: number }
export type Point = [x: number, y: number]

interface Props {
  title:    string
  /** Nomes dos eixos, como nos gráficos dos mapas. */
  xName:    string
  yName:    string
  xDomain:  [number, number]
  yDomain:  [number, number]
  /** Rótulos do eixo X; padrão: cinco, igualmente espaçados. */
  xTicks?:  number[]
  /** A linha e os pontos arrastáveis, com o arraste em curso aplicado. */
  shape:    (draft: Draft | null) => { line: Point[]; handles: Point[] }
  refLine?: Point[] | null
  axis:     'x' | 'y'
  step:     number
  height?:  number
  /** Cor do ponto (e do trecho que sai dele). */
  colorOf?:   (index: number, y: number) => string
  /** Valores fora da escala: presos na borda, com o ponto vazado e o trecho tracejado. */
  offScale?:  (y: number) => boolean
  selected?:  (index: number) => boolean
  onSelect?:  (index: number) => void
  /** Arrastar o mouse a partir de uma área vazia escolhe os pontos dentro do retângulo. */
  onBoxSelect?: (indices: number[]) => void
  onCommit: (index: number, value: number) => void
}

const LEFT = 56, RIGHT = 16, TOP = 24, BOTTOM = 44
const LINE_COLOR = '#3b82f6', SELECTED_COLOR = '#60a5fa'
const AXIS_TEXT = 'fill-gray-400 text-[9px]', AXIS_NAME = 'fill-gray-400 text-[11px]'
const ticks = ([min, max]: [number, number]) => Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4)

export function DragChart({
  title, xName, yName, xDomain, yDomain, xTicks, shape, refLine, axis, step, height: H = 220,
  colorOf = () => LINE_COLOR, offScale = () => false, selected, onSelect, onBoxSelect, onCommit,
}: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  // Desenhado em pixels reais: o texto não cresce junto com o gráfico.
  const [W, setWidth] = useState(480)
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const obs = new ResizeObserver(([entry]) => { if (entry.contentRect.width > 0) setWidth(entry.contentRect.width) })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const { line, handles } = shape(draft)
  const [box, setBox] = useState<{ from: Point; to: Point } | null>(null)
  const pointerAt = (e: React.PointerEvent): Point => {
    const rect = svg.current!.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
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

  // Como no gráfico dos mapas: o balão segue o ponto mais próximo do mouse no eixo X.
  const [hover, setHover] = useState<number | null>(null)
  const nearest = (e: React.PointerEvent) => {
    const at = pointerAt(e)[0]
    return handles.reduce((best, [x], i) => (Math.abs(px(x) - at) < Math.abs(px(handles[best][0]) - at) ? i : best), 0)
  }
  const tipIndex = draft?.index ?? (box ? null : hover)
  const tip = tipIndex === null ? null : handles[tipIndex]
  const shown = (v: number) => String(v).replace('.', ',')

  function finishBox() {
    if (!box) return
    const [x1, x2] = [box.from[0], box.to[0]].sort((a, b) => a - b)
    const [y1, y2] = [box.from[1], box.to[1]].sort((a, b) => a - b)
    setBox(null)
    // Um clique parado não é um retângulo.
    if (x2 - x1 <= 3 && y2 - y1 <= 3) return
    const inside = handles.flatMap(([x, y], i) => (px(x) >= x1 && px(x) <= x2 && py(y) >= y1 && py(y) <= y2 ? [i] : []))
    if (inside.length > 0) onBoxSelect?.(inside)
  }

  return (
    <figure className="relative w-full">
      <svg ref={svg} width="100%" height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="block select-none" style={{ background: '#111827' }}
        // Só com o mouse: no toque, arrastar continua rolando a tela.
        onPointerDown={e => {
          if (!onBoxSelect || e.pointerType !== 'mouse' || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setBox({ from: pointerAt(e), to: pointerAt(e) })
        }}
        onPointerMove={e => {
          setHover(nearest(e))
          if (box) setBox({ from: box.from, to: pointerAt(e) })
        }}
        onPointerLeave={() => setHover(null)}
        onPointerUp={finishBox}
        onPointerCancel={() => setBox(null)}>
        {ticks(yDomain).map(y => (
          <g key={y}>
            <line x1={LEFT} x2={W - RIGHT} y1={py(y)} y2={py(y)} className="stroke-gray-800" />
            <text x={LEFT - 6} y={py(y) + 3} textAnchor="end" className={AXIS_TEXT}>{Number(y.toFixed(1))}</text>
          </g>
        ))}
        {(xTicks ?? ticks(xDomain)).map((x, i) => (
          <g key={i}>
            <line x1={px(x)} x2={px(x)} y1={TOP} y2={H - BOTTOM} className="stroke-gray-800" />
            <text x={px(x)} y={H - BOTTOM + 14} textAnchor="middle" className={AXIS_TEXT}>{Math.round(x)}</text>
          </g>
        ))}
        <line x1={LEFT} x2={W - RIGHT} y1={H - BOTTOM} y2={H - BOTTOM} className="stroke-gray-700" />
        <line x1={LEFT} x2={LEFT} y1={TOP} y2={H - BOTTOM} className="stroke-gray-700" />
        <text x={(LEFT + W - RIGHT) / 2} y={H - 10} textAnchor="middle" className={AXIS_NAME}>{xName}</text>
        <text transform={`rotate(-90 14 ${(TOP + H - BOTTOM) / 2})`} x={14} y={(TOP + H - BOTTOM) / 2} textAnchor="middle" className={AXIS_NAME}>{yName}</text>
        {refLine && <polyline points={path(refLine)} fill="none" strokeDasharray="6 4" className="stroke-gray-500" strokeWidth={1} />}
        {line.slice(1).map((point, i) => (
          <polyline key={i} points={path([line[i], point])} fill="none" stroke={colorOf(Math.min(i, handles.length - 1), line[i][1])} strokeWidth={1.5}
            strokeDasharray={offScale(line[i][1]) || offScale(point[1]) ? '3 4' : undefined} />
        ))}
        {handles.map(([x, y], index) => {
          const size = selected?.(index) ? 9 : 6
          return (
            <g key={index}>
              <rect
                x={px(x) - size / 2} y={py(y) - size / 2} width={size} height={size} strokeWidth={1.5}
                fill={offScale(y) ? '#111827' : selected?.(index) ? SELECTED_COLOR : colorOf(index, y)}
                stroke={offScale(y) ? (selected?.(index) ? SELECTED_COLOR : colorOf(index, y)) : undefined}
              />
              // Área de toque maior que o ponto.
              <circle
                data-testid={`handle-${index}`}
                cx={px(x)} cy={py(y)} r={22} fill="transparent"
                className={`touch-none ${axis === 'x' ? 'cursor-ew-resize' : 'cursor-ns-resize'}`}
                onPointerDown={e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); setDraft({ index, value: axis === 'x' ? x : y }) }}
                onPointerMove={e => { if (draft?.index === index) setDraft({ index, value: valueAt(e) }) }}
                // Só ao soltar: antes disso o navegador ainda leva o foco embora.
                onPointerUp={() => { if (draft?.index === index) onCommit(index, draft.value); setDraft(null); onSelect?.(index) }}
                onPointerCancel={() => setDraft(null)}
              />
            </g>
          )
        })}
        {box && (
          <rect
            x={Math.min(box.from[0], box.to[0])} y={Math.min(box.from[1], box.to[1])}
            width={Math.abs(box.to[0] - box.from[0])} height={Math.abs(box.to[1] - box.from[1])}
            fill="rgba(59,130,246,0.12)" stroke="#60a5fa" pointerEvents="none"
          />
        )}
      </svg>
      {tip && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded border border-gray-700 bg-gray-800 px-2 py-1 text-[11px] leading-relaxed text-gray-100 shadow-lg"
          // Perto da borda direita o balão vira para o outro lado do ponto.
          style={{ top: Math.max(0, py(tip[1]) - 20), ...(px(tip[0]) > W / 2 ? { right: W - px(tip[0]) + 12 } : { left: px(tip[0]) + 12 }) }}
        >
          <b>{xName}:</b> {shown(tip[0])}
          <span className="block">
            <span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: colorOf(tipIndex!, tip[1]) }} />
            {yName}: <b>{shown(tip[1])}</b>
          </span>
        </div>
      )}
    </figure>
  )
}
