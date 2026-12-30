/** Alarmes do usuário, como na capability `alarms` do app Android. */
export const OPERATORS = ['<', '<=', '=', '≠', '>=', '>'] as const
export type Operator = (typeof OPERATORS)[number]
export type Severity = 'WARN' | 'CRITICAL'

export interface Condition { signal: string; operator: Operator; value: number }

export interface AlarmDef {
  id: string
  name: string
  description: string
  enabled: boolean
  severity: Severity
  sound: boolean
  durationSeconds: number
  /** Todas precisam valer ao mesmo tempo. */
  conditions: Condition[]
}
