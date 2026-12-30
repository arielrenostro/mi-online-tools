import { useRef } from 'react'
import { readWidget, signalLabel } from '@/live/dashboard/reading'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { CARD, LABEL, VALUE, setAttr, setFitted } from './dom'
import type { WidgetProps } from './types'
import { useFeed } from './useFeed'

/** O texto do estado do sinal (OL, CL…) ou, sem estados, o número. */
export function IndicatorWidget({ widget, feed, active }: WidgetProps) {
  const root  = useRef<HTMLDivElement>(null)
  const value = useRef<HTMLDivElement>(null)

  useFeed(feed, active, () => {
    const r = readWidget(widget, feed, useSignalRangesStore.getState().overrides)
    setAttr(root.current, 'data-state', r.state)
    setFitted(value.current, r.text, 46)
  })

  return (
    <div ref={root} data-state="nodata" className={CARD}>
      <div ref={value} className={`flex min-h-0 flex-1 items-center justify-center whitespace-nowrap ${VALUE}`} />
      <div className={LABEL}>{signalLabel(widget.signals[0] ?? '')}</div>
    </div>
  )
}
