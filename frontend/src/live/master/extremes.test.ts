import { describe, expect, it } from 'vitest'
import { accumulateExtremes } from './extremes'

describe('accumulateExtremes', () => {
  it('começa com o primeiro valor e ignora o timestamp', () => {
    expect(accumulateExtremes({}, { timestamp_ms: 0, RPM: 900 })).toEqual({ RPM: { min: 900, max: 900 } })
  })

  it('amplia mínimo e máximo, inclusive com valor negativo', () => {
    let e = accumulateExtremes({}, { timestamp_ms: 0, Boost: 10 })
    e = accumulateExtremes(e, { timestamp_ms: 0, Boost: -62 })
    e = accumulateExtremes(e, { timestamp_ms: 0, Boost: 118 })
    e = accumulateExtremes(e, { timestamp_ms: 0, Boost: 40 })
    expect(e.Boost).toEqual({ min: -62, max: 118 })
  })

  it('mantém o sinal que não veio no quadro e não altera a entrada', () => {
    const prev = { CLT: { min: 80, max: 90 } }
    const next = accumulateExtremes(prev, { timestamp_ms: 0, RPM: 900 })
    expect(next.CLT).toEqual({ min: 80, max: 90 })
    expect(prev).toEqual({ CLT: { min: 80, max: 90 } })
  })
})
