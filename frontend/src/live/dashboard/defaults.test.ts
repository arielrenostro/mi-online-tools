import { describe, expect, it } from 'vitest'
import { activeIndex, dashboardsFor, DEFAULT_DASHBOARDS } from './defaults'

const signals = (id: string) => DEFAULT_DASHBOARDS.find(d => d.id === id)!.widgets.map(w => `${w.type}:${w.signals.join('+')}`)

describe('painéis padrão', () => {
  it('três por orientação, na ordem e com as grades', () => {
    expect(dashboardsFor('PORTRAIT').map(d => [d.id, d.columns, d.rows])).toEqual([['valores-p', 2, 6], ['instrumentos-p', 2, 3], ['graficos-p', 1, 3]])
    expect(dashboardsFor('LANDSCAPE').map(d => [d.id, d.columns, d.rows])).toEqual([['valores-l', 4, 3], ['instrumentos-l', 3, 2], ['graficos-l', 3, 1]])
  })

  it('os sinais de cada painel', () => {
    expect(signals('valores-p')).toEqual(['RPM', 'MAP', 'Boost', 'Lambda 1', 'Lambda Target', 'Lambda Corr', 'Ign. Adv.', 'CLT', 'IAT', 'Batt Volt.', 'Pressão Óleo', 'Pedal'].map(s => `NUMERIC:${s}`))
    expect(signals('instrumentos-l')).toEqual(['GAUGE:RPM', 'GAUGE:Boost', 'BAR:Lambda 1', 'BAR:CLT', 'INDICATOR:Lambda Loop', 'NUMERIC:Batt Volt.'])
    expect(signals('graficos-p')).toEqual(['GRAPH:RPM+MAP', 'GRAPH:Lambda 1+Lambda Target', 'GRAPH:Ign. Adv.'])
  })

  it('tudo 1×1, com picos, sem limites e sem sobreposição', () => {
    for (const d of DEFAULT_DASHBOARDS) {
      expect(new Set(d.widgets.map(w => `${w.col},${w.row}`)).size).toBe(d.widgets.length)
      for (const w of d.widgets) {
        expect(w).toMatchObject({ colSpan: 1, rowSpan: 1, options: { showPeak: true } })
        expect(Object.keys(w.options)).toEqual(['showPeak'])
        expect(w.col).toBeLessThan(d.columns)
        expect(w.row).toBeLessThan(d.rows)
      }
    }
  })

  it('id desconhecido abre o primeiro', () => {
    expect(activeIndex(dashboardsFor('PORTRAIT'), 'graficos-p')).toBe(2)
    expect(activeIndex(dashboardsFor('PORTRAIT'), 'x')).toBe(0)
    expect(activeIndex(dashboardsFor('PORTRAIT'), undefined)).toBe(0)
  })
})
