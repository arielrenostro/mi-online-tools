import { canonicalSignalName } from '@/signals/signalRegistry'
import { fits, MAX_COLUMNS, MAX_ROWS } from './edit'
import type { DashboardDoc, GraphSignalRange, WidgetDoc, WidgetOptions, WidgetType } from './model'
import { MAX_GRAPH_SIGNALS } from './options'

const TYPES: readonly WidgetType[] = ['NUMERIC', 'GAUGE', 'BAR', 'GRAPH', 'INDICATOR']
const NUMBERS = ['min', 'max', 'redlineMin', 'redlineMax', 'decimals'] as const
const RANGE_NUMBERS = ['min', 'max', 'decimalPlaces'] as const

type Raw = Record<string, unknown>

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v: unknown): v is string => typeof v === 'string' && v !== ''
const isCount = (v: unknown, max: number): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= max

function finiteOnly<K extends string>(raw: Raw, keys: readonly K[]): Partial<Record<K, number>> {
  const result: Partial<Record<K, number>> = {}
  for (const key of keys) if (Number.isFinite(raw[key])) result[key] = raw[key] as number
  return result
}

function options(raw: unknown): WidgetOptions {
  if (!isObject(raw)) return {}
  const result: WidgetOptions = finiteOnly(raw, NUMBERS)
  if (typeof raw.showPeak === 'boolean') result.showPeak = raw.showPeak
  if (isObject(raw.signalRanges)) {
    const ranges: Record<string, GraphSignalRange> = {}
    for (const [name, range] of Object.entries(raw.signalRanges)) {
      if (!isObject(range)) continue
      const own: GraphSignalRange = finiteOnly(range, RANGE_NUMBERS)
      if (isText(range.color)) own.color = range.color
      ranges[canonicalSignalName(name)] = own
    }
    result.signalRanges = ranges
  }
  return result
}

function widget(raw: unknown): WidgetDoc | null {
  if (!isObject(raw)) return null
  const { id, type, col, row, colSpan, rowSpan, signals } = raw
  if (!isText(id) || !TYPES.includes(type as WidgetType) || !Array.isArray(signals)) return null
  if (![col, row, colSpan, rowSpan].every(Number.isInteger)) return null
  const names = signals.filter(isText).map(canonicalSignalName).slice(0, type === 'GRAPH' ? MAX_GRAPH_SIGNALS : 1)
  if (!names.length) return null
  return {
    id, type: type as WidgetType,
    col: col as number, row: row as number, colSpan: colSpan as number, rowSpan: rowSpan as number,
    signals: names, options: options(raw.options),
  }
}

/** O que foi gravado, sem o que não dá para ler; `null` se nem é uma lista. */
export function sanitizeDashboards(saved: unknown): DashboardDoc[] | null {
  if (!Array.isArray(saved)) return null
  const result: DashboardDoc[] = []
  for (const raw of saved) {
    if (!isObject(raw)) continue
    const { id, name, orientation, columns, rows } = raw
    if (!isText(id) || !isText(name) || (orientation !== 'PORTRAIT' && orientation !== 'LANDSCAPE')) continue
    if (!isCount(columns, MAX_COLUMNS) || !isCount(rows, MAX_ROWS) || result.some(d => d.id === id)) continue
    const doc: DashboardDoc = { schemaVersion: 2, id, name, orientation, columns, rows, widgets: [] }
    for (const item of Array.isArray(raw.widgets) ? raw.widgets : []) {
      const next = widget(item)
      if (next && fits(doc, next) && !doc.widgets.some(w => w.id === next.id)) doc.widgets.push(next)
    }
    result.push(doc)
  }
  return result
}
