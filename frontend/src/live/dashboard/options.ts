import type { SignalRangeOverrides } from '@/store/signalRangesStore'
import type { WidgetDoc, WidgetType } from './model'
import { widgetRange } from './scale'

export const MAX_GRAPH_SIGNALS = 7

export function newWidget(id: string, type: WidgetType, col: number, row: number, signals: string[]): WidgetDoc {
  return { id, type, col, row, colSpan: 1, rowSpan: 1, signals, options: { showPeak: true } }
}

/** Os tipos de um sinal compartilham as opções; de ou para gráfico elas não se correspondem. */
export function changeType(widget: WidgetDoc, type: WidgetType): WidgetDoc {
  if (type === widget.type) return widget
  if (type !== 'GRAPH' && widget.type !== 'GRAPH') return { ...widget, type }
  return { ...widget, type, signals: widget.signals.slice(0, 1), options: { showPeak: true } }
}

/** Para os tipos de um sinal: faixa, limites e casas eram do sinal antigo. */
export function changeSignal(widget: WidgetDoc, signal: string): WidgetDoc {
  if (widget.signals[0] === signal) return widget
  const { showPeak } = widget.options
  return { ...widget, signals: [signal], options: showPeak === undefined ? {} : { showPeak } }
}

export function setGraphSignals(widget: WidgetDoc, signals: string[]): WidgetDoc {
  if (!signals.length) return widget
  const kept = signals.slice(0, MAX_GRAPH_SIGNALS)
  const { signalRanges, ...options } = widget.options
  const ranges = Object.fromEntries(Object.entries(signalRanges ?? {}).filter(([name]) => kept.includes(name)))
  return { ...widget, signals: kept, options: Object.keys(ranges).length ? { ...options, signalRanges: ranges } : options }
}

/** Campo vazio é `undefined` (usa o padrão); texto que não é número é `null`. */
export function parseOptional(text: string): number | undefined | null {
  const trimmed = text.trim()
  if (!trimmed) return undefined
  const value = Number(trimmed.replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

const badDecimals = (d: number | undefined) => d !== undefined && !(Number.isInteger(d) && d >= 0 && d <= 3)

/** Mensagem do primeiro problema, ou `null`. Valida só o que o widget define. */
export function validateWidget(widget: WidgetDoc, overrides: SignalRangeOverrides): string | null {
  const graph = widget.type === 'GRAPH'
  for (const signal of widget.signals) {
    const own = graph ? widget.options.signalRanges?.[signal] ?? {} : widget.options
    const decimals = graph ? widget.options.signalRanges?.[signal]?.decimalPlaces : widget.options.decimals
    if (badDecimals(decimals)) return `${signal}: casas decimais vão de 0 a 3.`
    if (own.min === undefined && own.max === undefined) continue
    const { min, max } = widgetRange(signal, { min: own.min, max: own.max }, overrides)
    if (!(min < max)) return `${signal}: o mínimo (${min}) tem de ser menor que o máximo (${max}).`
  }
  return null
}
