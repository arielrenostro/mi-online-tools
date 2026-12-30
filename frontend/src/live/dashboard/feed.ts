import { accumulateExtremes, type Extremes } from '@/live/master/extremes'
import type { DatalogRow } from '@/types/datalog'

export interface HistoryRow { t: number; values: DatalogRow }

/**
 * Os dois quadros da Master chegam quase juntos: sem juntá-los, o intervalo mediano cai a perto de
 * zero e toda pausa normal entre rajadas pareceria uma lacuna no gráfico.
 */
const SAME_SAMPLE_MS = 40

/** A maior janela de gráfico configurável. */
export const HISTORY_MS = 120_000

/** De onde os widgets leem: a telemetria nos Painéis, a demonstração no showcase. */
export interface TelemetryFeed {
  /** `t` é um relógio monotônico, em ms. */
  push(frame: DatalogRow, t: number): void
  clear(): void
  /** Sinais em alarme; vazio na telemetria até os alarmes existirem. */
  setFlags(signals: readonly string[]): void
  subscribe(listener: () => void): () => void
  values(): DatalogRow | null
  extremes(): Extremes
  flags(): ReadonlySet<string>
  history(): readonly HistoryRow[]
}

export function createFeed(derive: (received: DatalogRow) => DatalogRow): TelemetryFeed {
  let received: DatalogRow | null = null
  let values: DatalogRow | null = null
  let extremes: Extremes = {}
  let flags: ReadonlySet<string> = new Set()
  let history: HistoryRow[] = []
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach(listener => listener())

  return {
    push(frame, t) {
      received = { ...received, ...frame }
      values = derive(received)
      extremes = accumulateExtremes(extremes, values)
      const last = history[history.length - 1]
      if (last && t - last.t < SAME_SAMPLE_MS) last.values = values
      else history.push({ t, values })
      const old = history.findIndex(row => row.t >= t - HISTORY_MS)
      if (old > 0) history.splice(0, old)
      notify()
    },
    clear() {
      if (!received && !flags.size) return
      received = null
      values = null
      extremes = {}
      flags = new Set()
      history = []
      notify()
    },
    setFlags(signals) {
      flags = new Set(signals)
      notify()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    values: () => values,
    extremes: () => extremes,
    flags: () => flags,
    history: () => history,
  }
}
