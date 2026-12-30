import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createFeed } from '@/live/dashboard/feed'
import { createAlarmController } from './controller'
import type { ActiveAlarm } from './engine'
import type { AlarmDef, Condition } from './model'

const alarm = (id: string, conditions: Condition[], extra: Partial<AlarmDef> = {}): AlarmDef =>
  ({ id, name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 0, conditions, ...extra })
const hot = alarm('hot', [{ signal: 'CLT', operator: '>', value: 100 }])
const both = alarm('both', [{ signal: 'RPM', operator: '>', value: 2000 }, { signal: 'MAP', operator: '>', value: 50 }])

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

function bench(initial: AlarmDef[]) {
  const feed = createFeed(r => r)
  const sound = { play: vi.fn(), unlock: vi.fn(), blocked: vi.fn(() => false) }
  const publish = vi.fn<(s: { active: ActiveAlarm[]; soundBlocked: boolean }) => void>()
  const state = { alarms: initial, live: true, t: 0 }
  const controller = createAlarmController({
    alarms: () => state.alarms, silenceMs: () => 30_000, live: () => state.live, now: () => state.t, feed, sound, publish,
  })
  return {
    feed, sound, publish, state, controller,
    push: (values: Record<string, number>) => feed.push({ timestamp_ms: 0, ...values }, state.t),
    ids: () => publish.mock.lastCall?.[0].active.map(a => a.alarm.id),
    playing: () => sound.play.mock.lastCall?.[0]?.key ?? null,
  }
}

describe('createAlarmController', () => {
  it('publica, marca os sinais de todas as condições e toca', () => {
    const b = bench([both])
    b.controller.start()
    b.push({ RPM: 2500, MAP: 80 })
    expect(b.ids()).toEqual(['both'])
    expect([...b.feed.flags()].sort()).toEqual(['MAP', 'RPM'])
    expect(b.playing()).toBe('both')
  })

  it('sem dados ao vivo não há alarme, marca nem som', () => {
    const b = bench([hot])
    b.controller.start()
    b.push({ CLT: 110 })
    b.state.live = false
    b.controller.tick()
    expect(b.ids()).toEqual([])
    expect(b.feed.flags().size).toBe(0)
    expect(b.playing()).toBeNull()
  })

  it('alarme sem som aparece, e toca o próximo que tem som', () => {
    const b = bench([{ ...hot, severity: 'CRITICAL', sound: false }, both])
    b.controller.start()
    b.push({ CLT: 110, RPM: 2500, MAP: 80 })
    expect(b.ids()).toEqual(['hot', 'both'])
    expect(b.playing()).toBe('both')
  })

  it('silenciar tira o cartão e a marca na hora; a faixa continua', () => {
    const b = bench([hot])
    b.controller.start()
    b.push({ CLT: 110 })
    b.controller.silence('hot')
    expect(b.ids()).toEqual([])
    expect(b.feed.flags().size).toBe(0)
    expect(b.playing()).toBeNull()
    expect(b.feed.limits()).toEqual({ CLT: { high: 100 } })
  })

  it('só publica quando algo muda', () => {
    const b = bench([hot])
    b.controller.start()
    b.push({ CLT: 110 })
    const published = b.publish.mock.calls.length
    b.state.t = 100
    b.push({ CLT: 111 })
    expect(b.publish.mock.calls.length).toBe(published)
    b.sound.blocked.mockReturnValue(true)
    b.controller.tick()
    expect(b.publish.mock.lastCall?.[0].soundBlocked).toBe(true)
  })

  it('reavalia sozinho e a limpeza para tudo', () => {
    const b = bench([{ ...hot, durationSeconds: 1 }])
    const stop = b.controller.start()
    b.push({ CLT: 110 })
    b.state.t = 1000
    vi.advanceTimersByTime(250)
    expect(b.ids()).toEqual(['hot'])
    stop()
    expect(vi.getTimerCount()).toBe(0)
    expect(b.playing()).toBeNull()
  })
})
