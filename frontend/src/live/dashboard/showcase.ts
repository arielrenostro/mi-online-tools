import type { DashboardDoc, WidgetDoc, WidgetOptions, WidgetType } from './model'

export const SHOWCASE_SIZES = [[1, 1], [2, 1], [1, 2], [2, 2], [4, 2]] as const

export type DemoFeedName = 'live' | 'alert' | 'empty'
export interface ShowcaseDoc { label: string; feed: DemoFeedName; doc: DashboardDoc }
export interface ShowcaseSection { title: string; docs: ShowcaseDoc[] }

/** Onde cabe cada tamanho numa grade de 4 colunas. */
const SIZE_POSITIONS = [[0, 0], [1, 0], [3, 0], [0, 1], [0, 3]]

type Cell = [signals: string[], options?: WidgetOptions]

function doc(id: string, type: WidgetType, rows: number, widgets: Omit<WidgetDoc, 'id' | 'type'>[]): DashboardDoc {
  return {
    schemaVersion: 2, id, name: id, orientation: 'PORTRAIT', columns: 4, rows,
    widgets: widgets.map((w, i) => ({ ...w, id: `${id}-${i}`, type })),
  }
}

const sizes = (type: WidgetType, signals: string[]): ShowcaseDoc => ({
  label: 'Tamanhos', feed: 'live',
  doc: doc(`${type}-sizes`, type, 5, SHOWCASE_SIZES.map(([colSpan, rowSpan], i) => ({
    col: SIZE_POSITIONS[i][0], row: SIZE_POSITIONS[i][1], colSpan, rowSpan, signals, options: {},
  }))),
})

/** Uma fileira de exemplos, cada um com a mesma largura. */
function state(type: WidgetType, label: string, feed: DemoFeedName, cells: Cell[], rowSpan = 1): ShowcaseDoc {
  const colSpan = cells.length === 1 ? 2 : 4 / cells.length
  return {
    label, feed,
    doc: doc(`${type}-${label}`, type, rowSpan, cells.map(([signals, options = {}], i) => ({
      col: i * colSpan, row: 0, colSpan, rowSpan, signals, options,
    }))),
  }
}

const limits: Cell[] = [[['Batt Volt.'], { redlineMin: 11.5 }], [['CLT'], { redlineMax: 100 }]]
const peaks: Cell[] = [[['RPM'], { showPeak: true }], [['MAP'], { showPeak: true }]]

const single = (type: WidgetType, title: string): ShowcaseSection => ({
  title,
  docs: [
    sizes(type, ['RPM']),
    state(type, 'Alerta baixo e alto', 'alert', limits),
    state(type, 'Com picos', 'live', peaks),
    state(type, 'Sem dados', 'empty', [[['RPM']], [['CLT'], { redlineMax: 100 }]]),
  ],
})

export const SHOWCASE_SECTIONS: ShowcaseSection[] = [
  single('NUMERIC', 'Valor'),
  single('GAUGE', 'Gauge'),
  single('BAR', 'Barra'),
  {
    title: 'Gráfico',
    docs: [
      sizes('GRAPH', ['RPM', 'MAP']),
      state('GRAPH', 'Um sinal, com lacuna', 'live', [[['RPM'], { showPeak: true }]], 2),
      state('GRAPH', 'Vários sinais', 'live', [[['Lambda 1', 'Lambda Target', 'Ign. Adv.'], { showPeak: true }]], 2),
      state('GRAPH', 'Alerta', 'alert', [[['CLT', 'IAT']]], 2),
      state('GRAPH', 'Sem dados', 'empty', [[['RPM', 'MAP']]], 2),
    ],
  },
  {
    title: 'Indicador',
    docs: [
      sizes('INDICATOR', ['Lambda Loop']),
      state('INDICATOR', 'Número', 'live', [[['Batt Volt.']]]),
      state('INDICATOR', 'Alerta', 'alert', [[['Lambda Loop']]]),
      state('INDICATOR', 'Sem dados', 'empty', [[['Lambda Loop']]]),
    ],
  },
]
