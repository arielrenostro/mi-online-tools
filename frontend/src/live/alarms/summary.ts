import type { AlarmDef } from './model'

export const decimalText = (value: number) => String(value).replace('.', ',')

export function summary(alarm: AlarmDef): string {
  const conditions = alarm.conditions.map(c => `${c.signal} ${c.operator} ${decimalText(c.value)}`).join(' e ')
  return alarm.durationSeconds > 0 ? `${conditions} por ${decimalText(alarm.durationSeconds)} s` : conditions
}

export const alarmTitle = (alarm: AlarmDef) => alarm.name.trim() || summary(alarm)
