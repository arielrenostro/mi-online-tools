import { useRef } from 'react'
import { readWidget, signalLabel } from '@/live/dashboard/reading'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { CARD, LABEL, VALUE, setAttr, setFitted, setText } from './dom'
import type { WidgetProps } from './types'
import { useFeed } from './useFeed'

export function NumericWidget({ widget, feed, active }: WidgetProps) {
  const root  = useRef<HTMLDivElement>(null)
  const value = useRef<HTMLDivElement>(null)
  const min   = useRef<HTMLSpanElement>(null)
  const max   = useRef<HTMLSpanElement>(null)

  useFeed(feed, active, () => {
    const r = readWidget(widget, feed, useSignalRangesStore.getState().overrides)
    setAttr(root.current, 'data-state', r.state)
    setFitted(value.current, r.text, 46)
    setText(min.current, r.peaks ? `mín ${r.peaks.minText}` : '')
    setText(max.current, r.peaks ? `máx ${r.peaks.maxText}` : '')
  })

  return (
    <div ref={root} data-state="nodata" className={CARD}>
      <div ref={value} className={`flex min-h-0 flex-1 items-center justify-center whitespace-nowrap ${VALUE}`} />
      {widget.options.showPeak && (
        <div className="flex h-[1.2em] justify-between gap-1 whitespace-nowrap text-[clamp(10px,min(14cqh,8cqw),15px)] leading-tight tabular-nums text-ink-secondary">
          <span ref={min} />
          <span ref={max} />
        </div>
      )}
      <div className={LABEL}>{signalLabel(widget.signals[0] ?? '')}</div>
    </div>
  )
}
