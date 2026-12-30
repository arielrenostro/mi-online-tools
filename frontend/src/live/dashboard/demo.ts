import { DISPLAY_SIGNAL_DEFS } from '@/signals/signalRegistry'
import type { DatalogRow } from '@/types/datalog'
import { createFeed, type TelemetryFeed } from './feed'

export const DEMO_STEP_MS = 100
const HISTORY_MS = 30_000
/** Trecho sem amostras no histórico inicial, para o gráfico mostrar uma lacuna. */
const GAP = { from: 15_000, to: 12_000 }

/** Onda entre `min` e `max` com período em segundos. */
const wave = (t: number, min: number, max: number, period: number, phase = 0) =>
  min + (max - min) * (0.5 + 0.5 * Math.sin((t / 1000 / period) * 2 * Math.PI + phase))

export function demoFrame(t: number): DatalogRow {
  return {
    timestamp_ms: t,
    'RPM': Math.round(wave(t, 900, 6200, 9)),
    'MAP': Math.round(wave(t, 35, 180, 9, 0.6)),
    'Boost': Math.round(wave(t, 0, 90, 9, 0.6)),
    'Lambda 1': wave(t, 0.8, 1.1, 5),
    'Lambda Target': wave(t, 0.85, 1, 11),
    'Ign. Adv.': Math.round(wave(t, -5, 32, 7)),
    'CLT': Math.round(wave(t, 80, 98, 30)),
    'IAT': Math.round(wave(t, 25, 55, 20)),
    'Batt Volt.': wave(t, 12.2, 14.4, 13),
    'Lambda Loop': Math.floor(wave(t, 0, 2.99, 12)),
  }
}

/** Valores parados, para os exemplos de alerta baixo e alto. */
export function alertFrame(t: number): DatalogRow {
  return { ...demoFrame(0), timestamp_ms: t, 'Batt Volt.': 10.8, 'CLT': 108, 'Lambda Loop': 0 }
}

export function createDemoFeeds(now: number): { live: TelemetryFeed; alert: TelemetryFeed; empty: TelemetryFeed } {
  const live = createFeed(row => row)
  const alert = createFeed(row => row)
  for (let age = HISTORY_MS; age >= 0; age -= DEMO_STEP_MS) {
    if (!(age < GAP.from && age > GAP.to)) live.push(demoFrame(now - age), now - age)
    alert.push(alertFrame(now - age), now - age)
  }
  alert.setFlags(['CLT', 'Lambda Loop'])
  return { live, alert, empty: createFeed(row => row) }
}

/** A demonstração mais uma onda para cada sinal que ela não tem: a prévia do editor oferece todos. */
export function previewFrame(t: number): DatalogRow {
  const row = demoFrame(t)
  DISPLAY_SIGNAL_DEFS.forEach((def, i) => {
    if (row[def.name] === undefined) row[def.name] = wave(t, def.min, def.max, 7 + (i % 5) * 2, i)
  })
  return row
}

export function createPreviewFeed(now: number): TelemetryFeed {
  const feed = createFeed(row => row)
  for (let age = HISTORY_MS; age >= 0; age -= DEMO_STEP_MS) feed.push(previewFrame(now - age), now - age)
  return feed
}
