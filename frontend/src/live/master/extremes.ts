import type { DatalogRow } from '@/types/datalog'

export type Extremes = Record<string, { min: number; max: number }>

/** Menor e maior valor de cada sinal, somando o quadro recebido aos anteriores. */
export function accumulateExtremes(previous: Extremes, frame: DatalogRow): Extremes {
  const next: Extremes = { ...previous }
  for (const [name, value] of Object.entries(frame)) {
    if (name === 'timestamp_ms') continue
    const seen = next[name]
    next[name] = seen
      ? { min: Math.min(seen.min, value), max: Math.max(seen.max, value) }
      : { min: value, max: value }
  }
  return next
}
