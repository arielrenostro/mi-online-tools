import { describe, expect, it } from 'vitest'
import { createClock } from './clock'

describe('createClock', () => {
  it('conta o tempo em que o aparelho dormiu, quando o relógio monotônico para', () => {
    let perf = 1000
    let wall = 500_000
    const now = createClock(() => perf, () => wall)
    const start = now()
    perf += 100; wall += 100
    expect(now() - start).toBe(100)
    perf += 100; wall += 120_100
    expect(now() - start).toBe(120_200)
    perf += 100; wall += 100
    expect(now() - start).toBe(120_300)
  })

  it('ignora um acerto de poucos segundos do relógio do sistema, que abriria uma lacuna falsa', () => {
    let perf = 0
    let wall = 500_000
    const now = createClock(() => perf, () => wall)
    perf = 100; wall += 1_900
    expect(now()).toBe(100)
  })

  it('não anda para trás quando o relógio do sistema é atrasado', () => {
    let perf = 0
    let wall = 500_000
    const now = createClock(() => perf, () => wall)
    perf = 100; wall = 100_000
    expect(now()).toBe(100)
  })
})
