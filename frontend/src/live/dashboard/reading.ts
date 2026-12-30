import { getSignalDef } from '@/signals/signalRegistry'
import type { SignalRangeOverrides } from '@/store/signalRangesStore'
import type { TelemetryFeed } from './feed'
import type { WidgetDoc } from './model'
import { atLimit, fraction, limitZones, valueText, widgetRange } from './scale'

export type WidgetState = 'normal' | 'alarm' | 'nodata'

export function signalLabel(signal: string): string {
  const unit = getSignalDef(signal)?.unit
  return unit && unit !== signal ? `${signal} · ${unit}` : signal
}

/** Tudo o que um widget de um sinal desenha; as posições são frações da faixa. */
export function readWidget(widget: WidgetDoc, feed: TelemetryFeed, overrides: SignalRangeOverrides) {
  const signal = widget.signals[0] ?? ''
  const { options } = widget
  const known = getSignalDef(signal) !== undefined
  const value = known ? feed.values()?.[signal] : undefined
  const seen = known && options.showPeak ? feed.extremes()[signal] : undefined
  const range = widgetRange(signal, options, overrides)
  const limited = widget.type !== 'INDICATOR' && value !== undefined && atLimit(value, options.redlineMin, options.redlineMax)
  const state: WidgetState = value === undefined ? 'nodata' : limited || feed.flags().has(signal) ? 'alarm' : 'normal'

  return {
    state,
    text: valueText(signal, value, options.decimals),
    fraction: value === undefined ? null : fraction(value, range),
    zones: limitZones(range, options.redlineMin, options.redlineMax),
    peaks: seen && value !== undefined ? {
      min: fraction(seen.min, range),
      max: fraction(seen.max, range),
      minText: valueText(signal, seen.min, options.decimals),
      maxText: valueText(signal, seen.max, options.decimals),
    } : null,
  }
}
