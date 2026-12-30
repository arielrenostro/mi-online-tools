import { parseOptional } from '@/live/dashboard/options'
import type { AlarmDef, Condition, Operator, Severity } from './model'
import { decimalText } from './summary'

export interface ConditionDraft { signal: string; operator: Operator; value: string }

/** O que o editor digita: os números ainda são texto. */
export interface AlarmDraft {
  name: string
  description: string
  enabled: boolean
  severity: Severity
  sound: boolean
  duration: string
  conditions: ConditionDraft[]
}

export const newCondition = (): ConditionDraft => ({ signal: '', operator: '>', value: '' })

export function toDraft(alarm?: AlarmDef): AlarmDraft {
  if (!alarm) return { name: '', description: '', enabled: true, severity: 'WARN', sound: true, duration: '0', conditions: [newCondition()] }
  const { name, description, enabled, severity, sound } = alarm
  return {
    name, description, enabled, severity, sound,
    duration: decimalText(alarm.durationSeconds),
    conditions: alarm.conditions.map(c => ({ ...c, value: decimalText(c.value) })),
  }
}

/** Texto = mensagem de erro. */
export function fromDraft(draft: AlarmDraft, id: string): AlarmDef | string {
  const conditions: Condition[] = []
  for (const { signal, operator, value } of draft.conditions) {
    const number = parseOptional(value)
    if (signal && typeof number === 'number') conditions.push({ signal, operator, value: number })
  }
  if (!draft.conditions.length || conditions.length !== draft.conditions.length) {
    return 'Complete cada condição com um sinal e um número.'
  }
  const duration = parseOptional(draft.duration)
  if (duration === null || (duration ?? 0) < 0) return 'A duração mínima é um número de segundos, de 0 em diante.'
  const { enabled, severity, sound } = draft
  return {
    id, name: draft.name.trim(), description: draft.description.trim(), enabled, severity, sound,
    durationSeconds: duration ?? 0, conditions,
  }
}
