import type { SignalRange } from '@/store/signalRangesStore'
import type { HistoryRow } from './feed'
import type { GraphSignalRange } from './model'

export interface Point { t: number; v: number }

export const SERIES_COLORS = ['#40C4FF', '#FFD740', '#E040FB', '#FF6E40', '#B388FF', '#69F0AE', '#FF5252']

export function seriesPoints(rows: readonly HistoryRow[], signal: string, from: number): Point[] {
  const points: Point[] = []
  for (const row of rows) {
    const v = row.values[signal]
    if (row.t >= from && v !== undefined) points.push({ t: row.t, v })
  }
  return points
}

function median(sorted: number[]): number {
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** Trechos contínuos: um intervalo maior que 3 vezes o mediano interrompe a linha. */
export function segments(points: readonly Point[]): Point[][] {
  if (!points.length) return []
  const gaps = points.slice(1).map((p, i) => p.t - points[i].t)
  const limit = gaps.length ? 3 * median([...gaps].sort((a, b) => a - b)) : 0
  const result = [[points[0]]]
  gaps.forEach((gap, i) => {
    if (limit > 0 && gap > limit) result.push([])
    result[result.length - 1].push(points[i + 1])
  })
  return result
}

export function windowExtremes(points: readonly Point[]): { min: number; max: number } | null {
  if (!points.length) return null
  let min = points[0].v
  let max = min
  for (const { v } of points) {
    if (v < min) min = v
    if (v > max) max = v
  }
  return { min, max }
}

/** Os valores das cinco linhas de referência, de baixo para cima. */
export function referenceValues({ min, max }: SignalRange): number[] {
  return [0, 0.25, 0.5, 0.75, 1].map(f => min + f * (max - min))
}

/** Casas para escrever as cinco linhas sem arredondar para outro valor (até 2). */
export function referenceDecimals(range: SignalRange): number {
  const exact = (d: number) => referenceValues(range).every(v => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6)
  return exact(0) ? 0 : exact(1) ? 1 : 2
}

export function scaleText(v: number, decimals = 1): string {
  const text = v.toFixed(decimals)
  return text.includes('.') ? text.replace(/\.?0+$/, '') : text
}

/** A cor escolhida ou a da posição; a já usada no mesmo gráfico dá lugar à próxima livre. */
export function seriesColors(signals: readonly string[], overrides: Record<string, GraphSignalRange> = {}): string[] {
  const used = new Set<string>()
  return signals.map((signal, i) => {
    const wanted = overrides[signal]?.color ?? SERIES_COLORS[i % SERIES_COLORS.length]
    const color = used.has(wanted) ? SERIES_COLORS.find(c => !used.has(c)) ?? wanted : wanted
    used.add(color)
    return color
  })
}
