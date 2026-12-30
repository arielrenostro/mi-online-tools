import { describe, expect, it } from 'vitest'
import type { AlarmDef } from './model'
import { alarmTitle, summary } from './summary'

const a: AlarmDef = { id: 'a', name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 10,
  conditions: [{ signal: 'Lambda 1', operator: '>', value: 1.2 }] }

describe('summary', () => {
  it('condições, vírgula decimal e duração', () => {
    expect(summary(a)).toBe('Lambda 1 > 1,2 por 10 s')
    expect(summary({ ...a, durationSeconds: 0, conditions: [{ signal: 'RPM', operator: '>', value: 2000 }, { signal: 'Pressão Óleo', operator: '<', value: 2 }] }))
      .toBe('RPM > 2000 e Pressão Óleo < 2')
  })
  it('o nome, quando há, vale acima do resumo', () => {
    expect(alarmTitle({ ...a, name: '  Pobre ' })).toBe('Pobre')
    expect(alarmTitle({ ...a, name: '  ' })).toBe('Lambda 1 > 1,2 por 10 s')
  })
})
