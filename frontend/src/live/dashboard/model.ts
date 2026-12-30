/** Modelo dos painéis, o mesmo documento do app Android (`DashboardDoc`). */
export type Orientation = 'PORTRAIT' | 'LANDSCAPE'
export type WidgetType = 'NUMERIC' | 'GAUGE' | 'BAR' | 'GRAPH' | 'INDICATOR'

export interface GraphSignalRange { min?: number; max?: number; decimalPlaces?: number; color?: string }

export interface WidgetOptions {
  min?: number
  max?: number
  redlineMin?: number
  redlineMax?: number
  decimals?: number
  showPeak?: boolean
  signalRanges?: Record<string, GraphSignalRange>
}

export interface WidgetDoc {
  id: string
  type: WidgetType
  col: number
  row: number
  colSpan: number
  rowSpan: number
  signals: string[]
  options: WidgetOptions
}

export interface DashboardDoc {
  schemaVersion: 2
  id: string
  name: string
  orientation: Orientation
  columns: number
  rows: number
  widgets: WidgetDoc[]
}
