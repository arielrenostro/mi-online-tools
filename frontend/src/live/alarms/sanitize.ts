import { canonicalSignalName } from '@/signals/signalRegistry'
import { OPERATORS, type AlarmDef, type Condition, type Operator } from './model'

type Raw = Record<string, unknown>
const object = (v: unknown): Raw => (v && typeof v === 'object' ? (v as Raw) : {})
const text = (v: unknown) => (typeof v === 'string' ? v : '')

function condition(saved: unknown): Condition | null {
  const { signal, operator, value } = object(saved)
  if (typeof signal !== 'string' || !signal) return null
  if (!OPERATORS.includes(operator as Operator)) return null
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return { signal: canonicalSignalName(signal), operator: operator as Operator, value }
}

/** Uma condição ruim descarta o alarme inteiro: meio alarme diria outra coisa. */
export function sanitizeAlarms(saved: unknown): AlarmDef[] {
  if (!Array.isArray(saved)) return []
  const seen = new Set<string>()
  const alarms: AlarmDef[] = []
  for (const item of saved) {
    const raw = object(item)
    const { id, durationSeconds } = raw
    if (typeof id !== 'string' || !id || seen.has(id) || !Array.isArray(raw.conditions)) continue
    const conditions = raw.conditions.map(condition)
    if (!conditions.length || conditions.some(c => !c)) continue
    seen.add(id)
    alarms.push({
      id,
      name: text(raw.name),
      description: text(raw.description),
      enabled: raw.enabled !== false,
      severity: raw.severity === 'CRITICAL' ? 'CRITICAL' : 'WARN',
      sound: raw.sound !== false,
      durationSeconds: typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) ? Math.max(0, durationSeconds) : 0,
      conditions: conditions as Condition[],
    })
  }
  return alarms
}
