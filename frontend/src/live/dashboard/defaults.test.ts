import { describe, expect, it } from 'vitest'
import { activeIndex, dashboardsFor, DEFAULT_DASHBOARDS } from './defaults'
import { SIGNAL_MAP } from '@/signals/signalRegistry'

describe('painéis padrão', () => {
  const NAMES = ['rua', 'monitor', 'acerto', 'turbo', 'saude']
  const widgets = (id: string) => DEFAULT_DASHBOARDS.find(d => d.id === id)!.widgets
  const signature = (id: string) => widgets(id).map(w =>
    `${w.type[0]}:${w.signals.join('+')}${w.colSpan * w.rowSpan > 1 ? ` ${w.colSpan}x${w.rowSpan}` : ''}`)

  it('cinco por orientação, na ordem e com as grades', () => {
    for (const [orientation, s, grid] of [['PORTRAIT', 'p', [2, 6]], ['LANDSCAPE', 'l', [4, 3]]] as const) {
      const docs = dashboardsFor(orientation)
      expect(docs.map(d => d.id)).toEqual(NAMES.map(n => `${n}-${s}`))
      expect(docs.map(d => d.name)).toEqual(['Rua', 'Monitor', 'Acerto', 'Turbo', 'Saúde'])
      for (const d of docs) expect([d.columns, d.rows]).toEqual(grid)
    }
  })

  it('os widgets de cada painel em retrato', () => {
    expect(signature('rua-p')).toEqual(['B:RPM 2x1', 'G:MAP', 'G:Boost', 'N:CLT', 'N:IAT', 'G:Lambda 1', 'G:Lambda Target', 'N:Lambda Corr', 'N:Inj. Utiliz.', 'G:Pressão Óleo', 'N:Batt Volt.'])
    expect(signature('monitor-p')).toEqual(['N:RPM', 'G:CLT', 'G:Pressão Óleo', 'G:IAT', 'G:Boost+Boost Target+MAP 2x2', 'G:Lambda 1+Lambda Target+Lambda Corr 2x2'])
    expect(signature('acerto-p')).toEqual(['N:Lambda 1', 'N:Lambda Target', 'N:Delta Lambda 1 Target', 'N:Lambda Corr', 'I:Lambda Loop', 'N:VE', 'G:Lambda 1+Lambda Target 2x2', 'G:RPM+MAP 2x1'])
    expect(signature('turbo-p')).toEqual(['G:Boost 1x2', 'N:Boost Target', 'N:Delta Boost Target', 'N:RPM', 'N:Pedal', 'N:Ign. Adv.', 'N:Knock', 'G:Boost+Boost Target 2x2'])
    expect(signature('saude-p')).toEqual(['B:CLT', 'B:IAT', 'B:Pressão Óleo', 'N:Batt Volt.', 'B:Inj. Utiliz.', 'N:Inj. Efetivo', 'N:Knock', 'N:Lambda 1', 'G:RPM+Pressão Óleo 2x1', 'G:CLT+IAT 2x1'])
  })

  it('paisagem tem os mesmos widgets, com as larguras próprias', () => {
    const plain = (id: string) => widgets(id).map(w => `${w.type}:${w.signals.join('+')}`).sort()
    for (const n of NAMES) expect(plain(`${n}-l`)).toEqual(plain(`${n}-p`))
    expect(signature('acerto-l').slice(6)).toEqual(['G:Lambda 1+Lambda Target 4x1', 'G:RPM+MAP 2x1'])
    expect(widgets('acerto-l')[6]).toMatchObject({ col: 0, row: 2 })
    expect(widgets('acerto-l')[7]).toMatchObject({ col: 2, row: 1 })
    expect(signature('turbo-l')).toEqual(['G:Boost 1x2', 'N:Boost Target', 'N:RPM', 'N:Ign. Adv.', 'N:Delta Boost Target', 'N:Pedal', 'N:Knock', 'G:Boost+Boost Target 4x1'])
  })

  it('cada painel cobre as 12 células uma única vez', () => {
    for (const d of DEFAULT_DASHBOARDS) {
      const cells = d.widgets.flatMap(w => Array.from({ length: w.colSpan * w.rowSpan }, (_, i) => {
        const col = w.col + (i % w.colSpan), row = w.row + Math.floor(i / w.colSpan)
        expect(col).toBeLessThan(d.columns)
        expect(row).toBeLessThan(d.rows)
        return `${col},${row}`
      }))
      expect(cells).toHaveLength(12)
      expect(new Set(cells).size).toBe(12)
    }
  })

  it('sinais existem, com picos e os limites combinados', () => {
    const LIMITS: Record<string, object> = {
      'CLT': { redlineMax: 105 }, 'IAT': { redlineMax: 60 }, 'Pressão Óleo': { redlineMin: 1 },
      'Batt Volt.': { redlineMin: 12, redlineMax: 15 }, 'Inj. Utiliz.': { redlineMax: 85 },
    }
    for (const w of DEFAULT_DASHBOARDS.flatMap(d => d.widgets)) {
      for (const s of w.signals) expect(SIGNAL_MAP.has(s), s).toBe(true)
      const limits = w.type === 'GRAPH' ? {} : LIMITS[w.signals[0]] ?? {}
      expect(w.options).toEqual({ showPeak: true, ...limits })
      for (const v of Object.values(limits)) {
        const def = SIGNAL_MAP.get(w.signals[0])!
        expect(v).toBeGreaterThanOrEqual(def.min)
        expect(v).toBeLessThanOrEqual(def.max)
      }
    }
  })

  it('id desconhecido abre o primeiro', () => {
    expect(activeIndex(dashboardsFor('PORTRAIT'), 'acerto-p')).toBe(2)
    expect(activeIndex(dashboardsFor('PORTRAIT'), 'graficos-p')).toBe(0)
    expect(activeIndex(dashboardsFor('PORTRAIT'), undefined)).toBe(0)
  })
})
