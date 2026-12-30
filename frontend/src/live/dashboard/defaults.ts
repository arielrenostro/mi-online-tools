import type { DashboardDoc, Orientation, WidgetDoc, WidgetOptions, WidgetType } from './model'

/** Sinais de um gráfico separados por `|`; a largura e a altura são em células. */
type Cell = [type: WidgetType, signals: string, colSpan?: number, rowSpan?: number]

const RUA: Cell[] = [
  ['BAR', 'RPM', 2], ['GAUGE', 'MAP'], ['GAUGE', 'Boost'],
  ['NUMERIC', 'CLT'], ['NUMERIC', 'IAT'], ['GAUGE', 'Lambda 1'], ['GAUGE', 'Lambda Target'],
  ['NUMERIC', 'Lambda Corr'], ['NUMERIC', 'Inj. Utiliz.'], ['GAUGE', 'Pressão Óleo'], ['NUMERIC', 'Batt Volt.'],
]

const MONITOR: Cell[] = [
  ['NUMERIC', 'RPM'], ['GAUGE', 'CLT'], ['GAUGE', 'Pressão Óleo'], ['GAUGE', 'IAT'],
  ['GRAPH', 'Boost|Boost Target|MAP', 2, 2], ['GRAPH', 'Lambda 1|Lambda Target|Lambda Corr', 2, 2],
]

const ACERTO = (lambdaWidth: number, lambdaHeight: number): Cell[] => [
  ['NUMERIC', 'Lambda 1'], ['NUMERIC', 'Lambda Target'],
  ['NUMERIC', 'Delta Lambda 1 Target'], ['NUMERIC', 'Lambda Corr'],
  ['INDICATOR', 'Lambda Loop'], ['NUMERIC', 'VE'],
  ['GRAPH', 'Lambda 1|Lambda Target', lambdaWidth, lambdaHeight], ['GRAPH', 'RPM|MAP', 2],
]

const TURBO_PORTRAIT: Cell[] = [
  ['GAUGE', 'Boost', 1, 2], ['NUMERIC', 'Boost Target'], ['NUMERIC', 'Delta Boost Target'],
  ['NUMERIC', 'RPM'], ['NUMERIC', 'Pedal'], ['NUMERIC', 'Ign. Adv.'], ['NUMERIC', 'Knock'],
  ['GRAPH', 'Boost|Boost Target', 2, 2],
]

const TURBO_LANDSCAPE: Cell[] = [
  ['GAUGE', 'Boost', 1, 2], ['NUMERIC', 'Boost Target'], ['NUMERIC', 'RPM'], ['NUMERIC', 'Ign. Adv.'],
  ['NUMERIC', 'Delta Boost Target'], ['NUMERIC', 'Pedal'], ['NUMERIC', 'Knock'],
  ['GRAPH', 'Boost|Boost Target', 4],
]

const SAUDE: Cell[] = [
  ['BAR', 'CLT'], ['BAR', 'IAT'], ['BAR', 'Pressão Óleo'], ['NUMERIC', 'Batt Volt.'],
  ['BAR', 'Inj. Utiliz.'], ['NUMERIC', 'Inj. Efetivo'], ['NUMERIC', 'Knock'], ['NUMERIC', 'Lambda 1'],
  ['GRAPH', 'RPM|Pressão Óleo', 2], ['GRAPH', 'CLT|IAT', 2],
]

/** Alarmes dos painéis padrão, fora os gráficos. */
const LIMITS: Record<string, Pick<WidgetOptions, 'redlineMin' | 'redlineMax'>> = {
  'CLT':          { redlineMax: 105 },
  'IAT':          { redlineMax: 60 },
  'Pressão Óleo': { redlineMin: 1 },
  'Batt Volt.':   { redlineMin: 12, redlineMax: 15 },
  'Inj. Utiliz.': { redlineMax: 85 },
}

const GRIDS: Record<Orientation, { columns: number; rows: number }> = {
  PORTRAIT:  { columns: 2, rows: 6 },
  LANDSCAPE: { columns: 4, rows: 3 },
}

/** Cada widget, na ordem da lista, vai para a primeira célula livre (linha a linha) em que cabe. */
function dashboard(id: string, name: string, orientation: Orientation, cells: Cell[]): DashboardDoc {
  const { columns, rows } = GRIDS[orientation]
  const taken = new Set<number>()
  const widgets = cells.map(([type, list, colSpan = 1, rowSpan = 1], i): WidgetDoc => {
    const signals = list.split('|')
    const area = (at: number) => Array.from({ length: colSpan * rowSpan },
      (_, n) => at + (n % colSpan) + Math.floor(n / colSpan) * columns)
    let at = 0
    while (at % columns + colSpan > columns || area(at).some(cell => taken.has(cell))) at++
    area(at).forEach(cell => taken.add(cell))
    return {
      id: `${id}-${i}`, type, signals, col: at % columns, row: Math.floor(at / columns), colSpan, rowSpan,
      options: { showPeak: true, ...(type !== 'GRAPH' && LIMITS[signals[0]]) },
    }
  })
  return { schemaVersion: 2, id, name, orientation, columns, rows, widgets }
}

export const DEFAULT_DASHBOARDS: DashboardDoc[] = [
  dashboard('rua-p', 'Rua', 'PORTRAIT', RUA),
  dashboard('monitor-p', 'Monitor', 'PORTRAIT', MONITOR),
  dashboard('acerto-p', 'Acerto', 'PORTRAIT', ACERTO(2, 2)),
  dashboard('turbo-p', 'Turbo', 'PORTRAIT', TURBO_PORTRAIT),
  dashboard('saude-p', 'Saúde', 'PORTRAIT', SAUDE),
  dashboard('rua-l', 'Rua', 'LANDSCAPE', RUA),
  dashboard('monitor-l', 'Monitor', 'LANDSCAPE', MONITOR),
  dashboard('acerto-l', 'Acerto', 'LANDSCAPE', ACERTO(4, 1)),
  dashboard('turbo-l', 'Turbo', 'LANDSCAPE', TURBO_LANDSCAPE),
  dashboard('saude-l', 'Saúde', 'LANDSCAPE', SAUDE),
]

export const dashboardsFor = (orientation: Orientation, docs: DashboardDoc[] = DEFAULT_DASHBOARDS) =>
  docs.filter(d => d.orientation === orientation)

export function activeIndex(docs: DashboardDoc[], id: string | undefined): number {
  return Math.max(0, docs.findIndex(d => d.id === id))
}
