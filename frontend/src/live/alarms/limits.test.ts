import { describe, expect, it } from 'vitest'
import { alarmLimits } from './limits'
import type { AlarmDef, Condition, Operator } from './model'

const alarm = (id: string, conditions: Condition[], extra: Partial<AlarmDef> = {}): AlarmDef =>
  ({ id, name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 0, conditions, ...extra })
const one = (id: string, operator: Operator, value: number, extra: Partial<AlarmDef> = {}) =>
  alarm(id, [{ signal: 'CLT', operator, value }], extra)

describe('alarmLimits', () => {
  it('uma condição dá o limite do lado dela, o mais restritivo', () => {
    expect(alarmLimits([one('a', '>', 110), one('b', '>=', 100), one('c', '<', 40), one('d', '<=', 50)]))
      .toEqual({ CLT: { high: 100, low: 50 } })
  })
  it('igualdade, desligado e condições combinadas não dão limite', () => {
    expect(alarmLimits([one('a', '=', 1), one('b', '≠', 1), one('c', '>', 1, { enabled: false })])).toEqual({})
    expect(alarmLimits([alarm('a', [{ signal: 'RPM', operator: '>', value: 1 }, { signal: 'CLT', operator: '>', value: 1 }])])).toEqual({})
  })
})
