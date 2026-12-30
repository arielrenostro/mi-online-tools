import { describe, expect, it, vi } from 'vitest'
import { createFeed } from './feed'
import { segments, seriesPoints } from './graph'

const frame = (values: Record<string, number>) => ({ timestamp_ms: 0, ...values })

describe('createFeed', () => {
  it('junta os quadros, guarda extremos e histórico', () => {
    const feed = createFeed(r => r)
    feed.push(frame({ RPM: 1000 }), 0)
    feed.push(frame({ CLT: 90 }), 100)
    expect(feed.values()).toMatchObject({ RPM: 1000, CLT: 90 })
    feed.push(frame({ RPM: 500 }), 200)
    expect(feed.extremes().RPM).toEqual({ min: 500, max: 1000 })
    expect(feed.history().map(r => r.t)).toEqual([0, 100, 200])
  })

  it('descarta o histórico mais velho que a janela máxima (volta do segundo plano)', () => {
    const feed = createFeed(r => r)
    feed.push(frame({ RPM: 1000 }), 0)
    feed.push(frame({ RPM: 800 }), 200_000)
    expect(feed.history()).toHaveLength(1)
  })

  it('clear apaga tudo e só avisa se havia algo', () => {
    const feed = createFeed(r => r)
    const listener = vi.fn()
    feed.subscribe(listener)
    feed.clear()
    expect(listener).not.toHaveBeenCalled()
    feed.push(frame({ RPM: 1000 }), 0)
    feed.setFlags(['RPM'])
    feed.clear()
    expect([feed.values(), feed.extremes(), feed.history(), feed.flags().size]).toEqual([null, {}, [], 0])
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('quadros que chegam juntos viram uma amostra só, sem quebrar a linha do gráfico', () => {
    const feed = createFeed(r => r)
    for (const t of [0, 100, 200, 300]) {
      feed.push(frame({ RPM: t }), t)
      feed.push(frame({ CLT: 90 }), t + 1)
    }
    expect(feed.history().map(r => r.t)).toEqual([0, 100, 200, 300])
    expect(feed.history()[3].values).toMatchObject({ RPM: 300, CLT: 90 })
    expect(segments(seriesPoints(feed.history(), 'RPM', 0))).toHaveLength(1)
  })

  it('os limites vindos de alarmes avisam os ouvintes e sobrevivem ao clear', () => {
    const feed = createFeed(r => r)
    const listener = vi.fn()
    feed.subscribe(listener)
    expect(feed.limits()).toEqual({})
    feed.setLimits({ RPM: { high: 6000 } })
    expect(listener).toHaveBeenCalledTimes(1)
    feed.push(frame({ RPM: 1 }), 0)
    feed.clear()
    expect(feed.limits()).toEqual({ RPM: { high: 6000 } })
  })
})
