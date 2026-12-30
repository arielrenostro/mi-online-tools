import type { DatalogRow } from '@/types/datalog'
import type { AlarmDef, Condition } from './model'

/** Um disparo curto ainda precisa ser lido. */
export const HOLD_MS = 3000
/** Acima disso o app esteve suspenso: o que se contava antes não vale mais. */
export const GAP_MS = 3000
const EPSILON = 1e-9

export interface ActiveAlarm { alarm: AlarmDef; firedAt: number }

export function matches({ signal, operator, value }: Condition, values: DatalogRow): boolean {
  const current: number | undefined = values[signal]
  if (current === undefined || !Number.isFinite(current)) return false
  switch (operator) {
    case '<':  return current < value
    case '<=': return current <= value
    case '=':  return Math.abs(current - value) <= EPSILON
    case '≠':  return Math.abs(current - value) > EPSILON
    case '>=': return current >= value
    case '>':  return current > value
  }
}

interface State {
  signature: string
  /** Desde quando as condições valem sem interrupção. */
  since?: number
  /** As condições valem, já cumprida a duração. */
  on: boolean
  holdUntil: number
  firedAt?: number
  silencedUntil?: number
}

export interface AlarmEngine {
  /** `values` null: sem dados. Devolve os disparados e não silenciados, do mais urgente ao menos. */
  evaluate(alarms: readonly AlarmDef[], values: DatalogRow | null, t: number): ActiveAlarm[]
  silence(id: string, until: number): void
}

const rank = (a: ActiveAlarm) => (a.alarm.severity === 'CRITICAL' ? 0 : 1)

export function createAlarmEngine(): AlarmEngine {
  const states = new Map<string, State>()
  let last: number | undefined

  /** Zera disparos e contagens; o silêncio é uma escolha do motorista e continua. */
  function forget() {
    states.forEach(state => Object.assign(state, { since: undefined, on: false, holdUntil: 0, firedAt: undefined }))
  }

  function stateOf(alarm: AlarmDef): State {
    const signature = JSON.stringify(alarm)
    let state = states.get(alarm.id)
    if (state?.signature !== signature) {
      state = { signature, on: false, holdUntil: 0 }
      states.set(alarm.id, state)
    }
    return state
  }

  return {
    evaluate(alarms, values, t) {
      if (!values || (last !== undefined && t - last > GAP_MS)) forget()
      last = t

      const enabled = alarms.filter(a => a.enabled)
      const ids = new Set(enabled.map(a => a.id))
      states.forEach((_, id) => { if (!ids.has(id)) states.delete(id) })

      const active: ActiveAlarm[] = []
      for (const alarm of enabled) {
        const state = stateOf(alarm)
        const met = !!values && alarm.conditions.every(c => matches(c, values))
        state.since = met ? state.since ?? t : undefined
        const held = state.since !== undefined && t - state.since >= alarm.durationSeconds * 1000
        const wasActive = state.on || t < state.holdUntil
        if (held && !state.on) {
          state.holdUntil = t + HOLD_MS
          if (!wasActive) state.firedAt = t
        }
        state.on = held

        const expired = state.silencedUntil !== undefined && t >= state.silencedUntil ? state.silencedUntil : undefined
        if (expired !== undefined) state.silencedUntil = undefined
        if (!state.on && t >= state.holdUntil) state.firedAt = undefined
        if (state.firedAt === undefined) continue
        if (expired !== undefined) state.firedAt = expired
        if (state.silencedUntil === undefined) active.push({ alarm, firedAt: state.firedAt })
      }
      return active.sort((a, b) => rank(a) - rank(b) || a.firedAt - b.firedAt)
    },
    silence(id, until) {
      const state = states.get(id)
      if (state) state.silencedUntil = until
    },
  }
}
