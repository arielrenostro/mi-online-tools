import { describe, expect, it } from 'vitest'
import { DEFAULT_DASHBOARDS } from './defaults'
import { sanitizeDashboards } from './sanitize'

const widget = { id: 'w', type: 'NUMERIC', col: 0, row: 0, colSpan: 1, rowSpan: 1, signals: ['RPM'], options: {} }
const panel = { schemaVersion: 2, id: 'd', name: 'D', orientation: 'PORTRAIT', columns: 2, rows: 2, widgets: [widget] }
const widgets = (...list: unknown[]) => sanitizeDashboards([{ ...panel, widgets: list }])![0].widgets
const next = { ...widget, id: 'n', col: 1 }

describe('leitura dos painéis gravados', () => {
  it('o que não é lista é nulo; a lista vazia e os padrões passam', () => {
    for (const saved of [null, {}, 'x', undefined]) expect(sanitizeDashboards(saved)).toBeNull()
    expect(sanitizeDashboards([])).toEqual([])
    expect(sanitizeDashboards(DEFAULT_DASHBOARDS)).toEqual(DEFAULT_DASHBOARDS)
  })
  it.each([
    ['sem id', { id: '' }], ['sem nome', { name: 3 }], ['orientação errada', { orientation: 'X' }],
    ['sem colunas', { columns: 0 }], ['colunas demais', { columns: 9 }], ['linhas demais', { rows: 13 }],
    ['id repetido', {}],
  ])('descarta o painel %s e mantém os outros', (_, change) => {
    const bad = { ...panel, ...change }
    expect(sanitizeDashboards([panel, bad, null])!.map(d => d.id)).toEqual(['d'])
  })
  it.each([
    ['de tipo desconhecido', { type: 'COMPARE' }], ['com coordenada quebrada', { col: 0.5 }], ['fora da grade', { row: 2 }],
    ['sobreposto', { col: 0 }], ['sem sinais', { signals: [] }], ['com id repetido', { id: 'w' }],
  ])('descarta o widget %s e mantém os outros', (_, change) => {
    expect(widgets(widget, { ...next, ...change }).map(w => w.col)).toEqual([0])
  })
  it('corta os sinais que passam do limite do tipo', () => {
    expect(widgets({ ...widget, signals: ['RPM', 'MAP'] })[0].signals).toEqual(['RPM'])
    const many = Array.from({ length: 9 }, (_, i) => `s${i}`)
    expect(widgets({ ...widget, type: 'GRAPH', signals: many })[0].signals).toHaveLength(7)
  })
  it('traduz nomes antigos, mantém sinal desconhecido e limpa opção inválida', () => {
    const [graph] = widgets({ ...widget, type: 'GRAPH', signals: ['Turbo Target', 'Sumiu'],
      options: { showPeak: 'sim', min: 'a', max: NaN, signalRanges: { 'Turbo Target': { max: 2, color: 7 } } } })
    expect(graph.signals).toEqual(['Boost Target', 'Sumiu'])
    expect(graph.options).toEqual({ signalRanges: { 'Boost Target': { max: 2 } } })
  })
  it('sem opções, fica um objeto vazio', () => {
    expect(widgets({ ...widget, options: undefined })[0].options).toEqual({})
  })
})
