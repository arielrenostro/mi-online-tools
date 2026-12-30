import { useRef } from 'react'
import { readWidget, signalLabel } from '@/live/dashboard/reading'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { CARD, setAttr, setText } from './dom'
import type { WidgetProps } from './types'
import { useFeed } from './useFeed'

/** Arco de 270° começando em 135°, raio 42,5 num quadro de 100; `pathLength` deixa o traço em %. */
const ARC = 'M 19.95 80.05 A 42.5 42.5 0 1 1 80.05 80.05'
const STROKE = 11

/** Desenha só o trecho `[from, from + length]` do arco (frações). */
function span(el: SVGPathElement | null, from: number | null, length = 0) {
  if (!el) return
  setAttr(el, 'visibility', from === null || length <= 0 ? 'hidden' : 'visible')
  if (from === null) return
  setAttr(el, 'stroke-dasharray', `${length * 100} 200`)
  setAttr(el, 'stroke-dashoffset', `${-from * 100}`)
}

const TICK = 0.015

function Arc({ arcRef, className, cap = 'butt' }: { arcRef?: React.RefObject<SVGPathElement>; className: string; cap?: 'butt' | 'round' }) {
  return (
    <path ref={arcRef} d={ARC} pathLength={100} fill="none" strokeWidth={STROKE} strokeLinecap={cap}
          className={className} visibility={arcRef ? 'hidden' : undefined} />
  )
}

export function GaugeWidget({ widget, feed, active }: WidgetProps) {
  const root  = useRef<HTMLDivElement>(null)
  const value = useRef<SVGTextElement>(null)
  const fill  = useRef<SVGPathElement>(null)
  const low   = useRef<SVGPathElement>(null)
  const high  = useRef<SVGPathElement>(null)
  const min   = useRef<SVGPathElement>(null)
  const max   = useRef<SVGPathElement>(null)
  const label = signalLabel(widget.signals[0] ?? '')

  useFeed(feed, active, () => {
    const r = readWidget(widget, feed, useSignalRangesStore.getState().overrides)
    setAttr(root.current, 'data-state', r.state)
    setText(value.current, r.text)
    const { lowEnd, highStart } = r.zones
    span(low.current, lowEnd === undefined ? null : 0, lowEnd)
    span(high.current, highStart ?? null, 1 - (highStart ?? 0))
    span(fill.current, r.fraction === null ? null : 0, r.fraction ?? 0)
    span(min.current, r.peaks ? r.peaks.min - TICK / 2 : null, TICK)
    span(max.current, r.peaks ? r.peaks.max - TICK / 2 : null, TICK)
  })

  return (
    <div ref={root} data-state="nodata" className={CARD}>
      <svg viewBox="0 0 100 92" preserveAspectRatio="xMidYMid meet" className="h-full min-h-0 w-full" role="img" aria-label={label}>
        <Arc cap="round" className="stroke-surface-line" />
        <Arc arcRef={low} className="stroke-danger/50" />
        <Arc arcRef={high} className="stroke-danger/50" />
        <Arc arcRef={fill} className="stroke-ink group-data-[state=alarm]:stroke-danger" />
        <Arc arcRef={min} className="stroke-accent" />
        <Arc arcRef={max} className="stroke-accent" />
        <text ref={value} x="50" y="50" textAnchor="middle" dominantBaseline="central" fontSize="22"
              className="fill-ink font-semibold tabular-nums group-data-[state=alarm]:fill-danger group-data-[state=nodata]:fill-nodata" />
        <text x="50" y="84" textAnchor="middle" fontSize="8" className="fill-ink-label"
              {...(label.length > 10 && { textLength: 46, lengthAdjust: 'spacingAndGlyphs' })}>{label}</text>
      </svg>
    </div>
  )
}
