import { useEffect, useRef } from 'react'
import { now as clock } from '@/live/dashboard/clock'
import { referenceDecimals, referenceValues, scaleText, segments, seriesColors, seriesPoints, windowExtremes } from '@/live/dashboard/graph'
import { fraction, valueText, widgetRange, NO_DATA } from '@/live/dashboard/scale'
import { signalLabel } from '@/live/dashboard/reading'
import { useDashboardStore } from '@/store/dashboardStore'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { setAttr } from './dom'
import type { WidgetProps } from './types'
import { useFeed } from './useFeed'

/** No máximo 10 desenhos por segundo, com ou sem amostra nova. */
const FRAME_MS = 100

/** Tokens do design system (`tailwind.config.ts`), que o canvas não lê. */
const LINE = '#242B33'
const NODATA = '#5A636B'
const DANGER = '#FF1744'

export function GraphWidget({ widget, feed, active }: WidgetProps) {
  const root    = useRef<HTMLDivElement>(null)
  const canvas  = useRef<HTMLCanvasElement>(null)
  const timer   = useRef<ReturnType<typeof setTimeout>>()
  const drawnAt = useRef(0)

  function paint() {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    const dpr = window.devicePixelRatio || 1
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const { options, signals } = widget
    const overrides = useSignalRangesStore.getState().overrides
    const span = useDashboardStore.getState().graphWindowSeconds * 1000
    const from = clock() - span
    const colors = seriesColors(signals, options.signalRanges)
    const series = signals.map((signal, i) => {
      const own = options.signalRanges?.[signal]
      return {
        signal,
        color: colors[i],
        decimals: own?.decimalPlaces,
        range: widgetRange(signal, { min: own?.min, max: own?.max }, overrides),
        points: seriesPoints(feed.history(), signal, from),
      }
    })
    const y = (frac: number) => 1 + (1 - frac) * (h - 2)

    ctx.strokeStyle = LINE
    ctx.lineWidth = 1
    for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
      ctx.beginPath()
      ctx.moveTo(0, y(frac))
      ctx.lineTo(w, y(frac))
      ctx.stroke()
    }

    // Os textos acompanham o menor lado, e as colunas não passam de metade da largura.
    const axisSize = Math.max(6, Math.min(12, h * 0.045, (w * 0.5) / (series.length * 3.2)))
    ctx.font = `${axisSize}px system-ui, sans-serif`
    ctx.textAlign = 'right'
    ctx.textBaseline = 'alphabetic'
    series.forEach((s, column) => {
      ctx.fillStyle = s.color
      const x = w - 3 - column * (axisSize * 3 + 3)
      const decimals = s.decimals ?? referenceDecimals(s.range)
      referenceValues(s.range).forEach((v, i) => {
        // A linha de cima não tem espaço acima dela: o número dela vai embaixo.
        ctx.fillText(scaleText(v, decimals), x, i === 4 ? y(1) + axisSize : y(i / 4) - 2)
      })
    })

    ctx.lineWidth = 1.5
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    for (const s of series) {
      ctx.strokeStyle = s.color
      for (const segment of segments(s.points)) {
        ctx.beginPath()
        segment.forEach((p, i) => {
          const px = ((p.t - from) / span) * w
          const py = y(fraction(p.v, s.range))
          if (i === 0) ctx.moveTo(px, py)
          if (i > 0 || segment.length === 1) ctx.lineTo(px, py)
        })
        ctx.stroke()
      }
    }

    const size = Math.max(7, Math.min(14, h * 0.055, w * 0.055))
    const readoutWidth = w - series.length * (axisSize * 3 + 3) - 20
    ctx.font = `${size}px system-ui, sans-serif`
    ctx.textAlign = 'left'
    let baseline = 0
    for (const s of series) {
      const last = s.points[s.points.length - 1]
      const text = (v: number) => (s.decimals === undefined ? valueText(s.signal, v) : scaleText(v, s.decimals))
      const head = `${signalLabel(s.signal)}   ${last ? text(last.v) : NO_DATA}`
      const seen = options.showPeak ? windowExtremes(s.points) : null
      const peaks = seen ? `máx ${text(seen.max)}   mín ${text(seen.min)}` : ''
      // Sem largura para tudo numa linha, os extremos descem para a de baixo.
      const lines = !peaks ? [head] : ctx.measureText(`${head}   ${peaks}`).width <= readoutWidth ? [`${head}   ${peaks}`] : [head, peaks]
      baseline += size * 1.4
      ctx.fillStyle = !last ? NODATA : feed.flags().has(s.signal) ? DANGER : s.color
      ctx.beginPath()
      ctx.arc(7, baseline - size * 0.32, size * 0.28, 0, Math.PI * 2)
      ctx.fill()
      lines.forEach((line, i) => {
        if (i) baseline += size * 1.2
        // Comprimido para não passar por cima das colunas de valores.
        ctx.fillText(line, 14, baseline, readoutWidth)
      })
    }

    setAttr(root.current, 'data-state', signals.some(s => feed.flags().has(s)) ? 'alarm' : 'normal')
  }

  /** Marca o próximo desenho; com histórico na tela, o tempo continua andando até o próximo. */
  function schedule() {
    if (timer.current !== undefined) return
    timer.current = setTimeout(() => {
      timer.current = undefined
      if (document.hidden) return
      drawnAt.current = performance.now()
      paint()
      if (feed.history().length) schedule()
    }, Math.max(0, drawnAt.current + FRAME_MS - performance.now()))
  }

  useFeed(feed, active, schedule)

  useEffect(() => {
    if (!active || !canvas.current) return
    const observer = new ResizeObserver(() => schedule())
    observer.observe(canvas.current)
    return () => {
      observer.disconnect()
      clearTimeout(timer.current)
      timer.current = undefined
    }
  // `schedule` só usa refs e props estáveis.
  }, [active, feed])

  return (
    <div ref={root} className="h-full w-full overflow-hidden rounded-control border border-surface-line bg-surface-elevated data-[state=alarm]:border-danger">
      <canvas ref={canvas} className="block h-full w-full" role="img" aria-label={`Gráfico de ${widget.signals.join(' e ')}`} />
    </div>
  )
}
