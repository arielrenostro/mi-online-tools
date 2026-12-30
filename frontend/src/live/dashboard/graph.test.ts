import { describe, expect, it } from 'vitest'
import { referenceDecimals, referenceValues, scaleText, segments, seriesColors, seriesPoints, windowExtremes } from './graph'
import type { HistoryRow } from './feed'

const at = (...ts: number[]) => ts.map(t => ({ t, v: 1 }))

describe('graph', () => {
  it('corta a linha em lacunas maiores que 3 vezes a mediana', () => {
    expect(segments(at(0, 100, 200, 900, 1000)).map(s => s.length)).toEqual([3, 2])
    expect(segments(at(0))).toHaveLength(1)
    expect(segments(at(0, 5000))).toHaveLength(1)
    expect(segments([])).toEqual([])
  })

  it('pontos de um sinal: pula linhas sem ele e o que é anterior à janela', () => {
    const rows: HistoryRow[] = [
      { t: 0, values: { timestamp_ms: 0, RPM: 1 } },
      { t: 100, values: { timestamp_ms: 0, CLT: 90 } as Record<string, number> & { timestamp_ms: number } },
      { t: 200, values: { timestamp_ms: 0, RPM: 3 } },
    ]
    expect(seriesPoints(rows, 'RPM', 0)).toEqual([{ t: 0, v: 1 }, { t: 200, v: 3 }])
    expect(seriesPoints(rows, 'RPM', 50)).toEqual([{ t: 200, v: 3 }])
  })

  it('cinco linhas de referência e texto sem zeros sobrando', () => {
    expect(referenceValues({ min: 0, max: 200 })).toEqual([0, 50, 100, 150, 200])
    expect(scaleText(4213)).toBe('4213')
    expect(scaleText(0.98, 2)).toBe('0.98')
    expect(scaleText(1)).toBe('1')
    expect(scaleText(100, 0)).toBe('100')
  })

  it('a escala usa as casas que os valores das linhas precisam', () => {
    const labels = (min: number, max: number) =>
      referenceValues({ min, max }).map(v => scaleText(v, referenceDecimals({ min, max })))
    expect(labels(0.7, 1.3)).toEqual(['0.7', '0.85', '1', '1.15', '1.3'])
    expect(labels(-45, 45)).toEqual(['-45', '-22.5', '0', '22.5', '45'])
    expect(labels(0, 7000)).toEqual(['0', '1750', '3500', '5250', '7000'])
    expect(referenceDecimals({ min: 0, max: 1 / 3 })).toBe(2)
  })

  it('extremos da janela', () => {
    expect(windowExtremes([])).toBeNull()
    expect(windowExtremes([{ t: 0, v: 2 }, { t: 1, v: -1 }])).toEqual({ min: -1, max: 2 })
  })

  it('nunca repete cor no mesmo gráfico', () => {
    const colors = seriesColors(['a', 'b'], { a: { color: '#FFD740' } })
    expect(colors[0]).toBe('#FFD740')
    expect(colors[1]).not.toBe('#FFD740')
    expect(new Set(seriesColors(['a', 'b', 'c'], { c: { color: '#40C4FF' } })).size).toBe(3)
  })
})
