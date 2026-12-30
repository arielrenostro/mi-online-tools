import type { DashboardDoc, Orientation, WidgetType } from './model'

type Cell = [type: WidgetType, ...signals: string[]]

const VALUES: Cell[] = ['RPM', 'MAP', 'Boost', 'Lambda 1', 'Lambda Target', 'Lambda Corr', 'Ign. Adv.',
  'CLT', 'IAT', 'Batt Volt.', 'Pressão Óleo', 'Pedal'].map(signal => ['NUMERIC', signal])

const INSTRUMENTS: Cell[] = [
  ['GAUGE', 'RPM'], ['GAUGE', 'Boost'], ['BAR', 'Lambda 1'],
  ['BAR', 'CLT'], ['INDICATOR', 'Lambda Loop'], ['NUMERIC', 'Batt Volt.'],
]

const GRAPHS: Cell[] = [['GRAPH', 'RPM', 'MAP'], ['GRAPH', 'Lambda 1', 'Lambda Target'], ['GRAPH', 'Ign. Adv.']]

/** Widgets 1×1 preenchendo a grade, linha a linha. */
function dashboard(id: string, name: string, orientation: Orientation, columns: number, rows: number, cells: Cell[]): DashboardDoc {
  return {
    schemaVersion: 2, id, name, orientation, columns, rows,
    widgets: cells.map(([type, ...signals], i) => ({
      id: `${id}-${i}`, type, signals, col: i % columns, row: Math.floor(i / columns), colSpan: 1, rowSpan: 1,
      options: { showPeak: true },
    })),
  }
}

export const DEFAULT_DASHBOARDS: DashboardDoc[] = [
  dashboard('valores-p', 'Valores', 'PORTRAIT', 2, 6, VALUES),
  dashboard('instrumentos-p', 'Instrumentos', 'PORTRAIT', 2, 3, INSTRUMENTS),
  dashboard('graficos-p', 'Gráficos', 'PORTRAIT', 1, 3, GRAPHS),
  dashboard('valores-l', 'Valores', 'LANDSCAPE', 4, 3, VALUES),
  dashboard('instrumentos-l', 'Instrumentos', 'LANDSCAPE', 3, 2, INSTRUMENTS),
  dashboard('graficos-l', 'Gráficos', 'LANDSCAPE', 3, 1, GRAPHS),
]

export const dashboardsFor = (orientation: Orientation, docs: DashboardDoc[] = DEFAULT_DASHBOARDS) =>
  docs.filter(d => d.orientation === orientation)

export function activeIndex(docs: DashboardDoc[], id: string | undefined): number {
  return Math.max(0, docs.findIndex(d => d.id === id))
}
