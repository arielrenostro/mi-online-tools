import { describe, expect, it } from 'vitest'
import type { WidgetDoc } from './model'
import { changeSignal, changeType, newWidget, parseOptional, setGraphSignals, validateWidget } from './options'

const gauge: WidgetDoc = {
  id: 'g', type: 'GAUGE', col: 0, row: 0, colSpan: 1, rowSpan: 1, signals: ['RPM'],
  options: { min: 0, redlineMax: 6000, decimals: 0, showPeak: false },
}
const graph: WidgetDoc = {
  ...gauge, type: 'GRAPH', signals: ['RPM', 'MAP'], options: { signalRanges: { RPM: { max: 1 }, MAP: { max: 2 } } },
}

describe('opções de um widget', () => {
  it('o novo nasce 1×1 com picos', () => {
    expect(newWidget('x', 'BAR', 1, 2, ['CLT'])).toEqual(
      { id: 'x', type: 'BAR', col: 1, row: 2, colSpan: 1, rowSpan: 1, signals: ['CLT'], options: { showPeak: true } })
  })
  it('trocar de tipo mantém as opções, menos de e para gráfico', () => {
    expect(changeType(gauge, 'INDICATOR').options).toEqual(gauge.options)
    expect(changeType(gauge, 'GRAPH')).toMatchObject({ signals: ['RPM'], options: { showPeak: true } })
    expect(changeType({ ...graph, signals: ['MAP', 'RPM'] }, 'BAR').signals).toEqual(['MAP'])
  })
  it('trocar o sinal limpa faixa, limites e casas', () => {
    expect(changeSignal(gauge, 'RPM')).toBe(gauge)
    expect(changeSignal(gauge, 'MAP').options).toEqual({ showPeak: false })
  })
  it('gráfico tem de 1 a 7 sinais', () => {
    expect(setGraphSignals(graph, ['MAP']).options.signalRanges).toEqual({ MAP: { max: 2 } })
    expect(setGraphSignals(graph, [])).toBe(graph)
    expect(setGraphSignals(graph, Array.from({ length: 8 }, (_, i) => `s${i}`)).signals).toHaveLength(7)
  })
  it('aceita vírgula e separa vazio de inválido', () => {
    expect(parseOptional('0,8')).toBe(0.8)
    expect(parseOptional(' ')).toBeUndefined()
    expect(parseOptional('1.2.3')).toBeNull()
  })
  it('recusa mínimo que não fica abaixo do máximo efetivo e casas fora de 0–3', () => {
    expect(validateWidget(gauge, {})).toBeNull()
    expect(validateWidget({ ...gauge, options: { min: 7000 } }, {})).toMatch(/mínimo/i)
    expect(validateWidget({ ...gauge, options: { min: 7000 } }, { RPM: { min: 0, max: 9000 } })).toBeNull()
    expect(validateWidget({ ...gauge, options: { decimals: 4 } }, {})).toMatch(/casas/i)
    expect(validateWidget({ ...gauge, signals: ['Sumiu'], options: {} }, {})).toBeNull()
  })
})
