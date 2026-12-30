import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/persistence/localStorage', () => ({ lsSet: vi.fn(() => true), lsGet: vi.fn(() => null), lsClear: vi.fn() }))

import type { AlarmDef } from '@/live/alarms/model'
import { lsSet } from '@/persistence/localStorage'
import { ALARMS_KEY, useAlarmStore } from './alarmStore'

const s = () => useAlarmStore.getState()
const alarm = (id: string): AlarmDef => ({ id, name: '', description: '', enabled: true, severity: 'WARN', sound: true,
  durationSeconds: 0, conditions: [{ signal: 'CLT', operator: '>', value: 100 }] })

beforeEach(() => {
  useAlarmStore.setState({ alarms: [], silenceSeconds: 30 })
  vi.mocked(lsSet).mockReset().mockReturnValue(true)
})

describe('alarmStore', () => {
  it('salva, troca pelo id, liga/desliga e apaga, gravando', () => {
    s().save(alarm('a'))
    s().save(alarm('b'))
    s().save({ ...alarm('a'), name: 'novo' })
    expect(s().alarms.map(a => [a.id, a.name])).toEqual([['a', 'novo'], ['b', '']])
    s().setEnabled('b', false)
    expect(s().alarms.map(a => a.enabled)).toEqual([true, false])
    s().remove('a')
    expect(s().alarms.map(a => a.id)).toEqual(['b'])
    expect(lsSet).toHaveBeenLastCalledWith(ALARMS_KEY, { alarms: s().alarms, silenceSeconds: 30 })
  })

  it('o silêncio fica entre 5 e 600 s', () => {
    s().setSilenceSeconds(1000)
    expect(s().silenceSeconds).toBe(600)
    s().setSilenceSeconds(1)
    expect(s().silenceSeconds).toBe(5)
    s().setSilenceSeconds(NaN)
    expect(s().silenceSeconds).toBe(5)
  })

  it('hydrate limpa o que não presta', () => {
    s().hydrate({ alarms: 'x' })
    expect([s().alarms, s().silenceSeconds]).toEqual([[], 30])
    s().hydrate({ alarms: [alarm('a')], silenceSeconds: 90 })
    expect([s().alarms.length, s().silenceSeconds]).toEqual([1, 90])
  })

  it('gravação recusada não muda o estado', () => {
    vi.mocked(lsSet).mockReturnValue(false)
    expect(s().save(alarm('a'))).toBe(false)
    expect(s().alarms).toEqual([])
  })
})
