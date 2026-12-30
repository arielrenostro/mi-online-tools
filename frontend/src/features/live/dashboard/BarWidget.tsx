import { useRef } from 'react'
import { readWidget, signalLabel } from '@/live/dashboard/reading'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { CARD, LABEL, VALUE, setAttr, setFitted } from './dom'
import type { WidgetProps } from './types'
import { useFeed } from './useFeed'

/** Uma marca na posição `at` do trilho; o que passa da ponta arredondada é recortado por ele. */
function place(el: HTMLDivElement | null, at: number | null) {
  if (!el) return
  const display = at === null ? 'none' : ''
  if (el.style.display !== display) el.style.display = display
  const transform = `translateX(${(at ?? 0) * 100}%)`
  if (at !== null && el.style.transform !== transform) el.style.transform = transform
}

function zone(el: HTMLDivElement | null, left: number | undefined, width: number) {
  if (!el) return
  el.style.display = left === undefined ? 'none' : ''
  el.style.left = `${(left ?? 0) * 100}%`
  el.style.width = `${width * 100}%`
}

function Mark({ markRef, className }: { markRef: React.RefObject<HTMLDivElement>; className: string }) {
  return (
    <div ref={markRef} className="absolute inset-0" style={{ display: 'none' }}>
      <div className={`absolute inset-y-0 left-0 -translate-x-1/2 ${className}`} />
    </div>
  )
}

export function BarWidget({ widget, feed, active }: WidgetProps) {
  const root  = useRef<HTMLDivElement>(null)
  const value = useRef<HTMLDivElement>(null)
  const low   = useRef<HTMLDivElement>(null)
  const high  = useRef<HTMLDivElement>(null)
  const line  = useRef<HTMLDivElement>(null)
  const min   = useRef<HTMLDivElement>(null)
  const max   = useRef<HTMLDivElement>(null)

  useFeed(feed, active, () => {
    const r = readWidget(widget, feed, useSignalRangesStore.getState().overrides)
    setAttr(root.current, 'data-state', r.state)
    setFitted(value.current, r.text, 30)
    const { lowEnd, highStart } = r.zones
    zone(low.current, lowEnd === undefined ? undefined : 0, lowEnd ?? 0)
    zone(high.current, highStart, 1 - (highStart ?? 0))
    place(line.current, r.fraction)
    place(min.current, r.peaks?.min ?? null)
    place(max.current, r.peaks?.max ?? null)
  })

  return (
    <div ref={root} data-state="nodata" className={CARD}>
      <div className="flex min-h-0 flex-1 items-center">
        <div className="relative h-[55%] w-full overflow-hidden rounded-full bg-surface-line">
          <div ref={low} className="absolute inset-y-0 bg-danger/50" style={{ display: 'none' }} />
          <div ref={high} className="absolute inset-y-0 bg-danger/50" style={{ display: 'none' }} />
          <Mark markRef={min} className="w-0.5 bg-ink-label" />
          <Mark markRef={max} className="w-0.5 bg-ink-label" />
          <Mark markRef={line} className="w-1.5 bg-accent" />
          <div ref={value} className={`absolute inset-0 flex items-center justify-center whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${VALUE}`} />
        </div>
      </div>
      <div className={LABEL}>{signalLabel(widget.signals[0] ?? '')}</div>
    </div>
  )
}
