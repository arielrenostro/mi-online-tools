import type { AlarmDef } from './model'

export type SignalLimits = Readonly<Record<string, { low?: number; high?: number }>>

/**
 * Faixas que os painéis herdam: só de alarme ligado com uma condição de `>`/`>=` (alto) ou `<`/`<=`
 * (baixo). Havendo vários no mesmo sinal, vale o mais restritivo.
 */
export function alarmLimits(alarms: readonly AlarmDef[]): SignalLimits {
  const limits: Record<string, { low?: number; high?: number }> = {}
  for (const alarm of alarms) {
    if (!alarm.enabled || alarm.conditions.length !== 1) continue
    const { signal, operator, value } = alarm.conditions[0]
    if (operator === '>' || operator === '>=') {
      limits[signal] = { ...limits[signal], high: Math.min(value, limits[signal]?.high ?? value) }
    } else if (operator === '<' || operator === '<=') {
      limits[signal] = { ...limits[signal], low: Math.max(value, limits[signal]?.low ?? value) }
    }
  }
  return limits
}
