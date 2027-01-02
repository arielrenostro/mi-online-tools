import type { MotorSection } from '@/utils/motorSections'
export interface ScatterPoint {
  rpm:     number
  map_kpa: number
  density: number
}

export type MapaAnalysisMode = 've_lambda' | 'coverage' | 'confidence'
export type MapaTab = 'arquivo' | 've' | 'ignition' | 'lambda' | 'boost' | 'motor'
export type DatalogTab = 'logs' | 'dashboard' | 'charts' | 'data' | 'dyno' | 'xy'

export type TelemetryScreen = 'hub' | 'paineis' | 'gravacoes' | 'datalog' | 'alarmes'

export interface ChartPanel {
  type:    'panel'
  panelId: string
  signals: string[]
  /** Altura em px. A altura de uma linha de painéis lado a lado é a maior das alturas. */
  height:  number
}

interface ChartSplitBase {
  type:     'split'
  children: [ChartLayout, ChartLayout]
  splitId:  string
}

/** Pilha vertical: a altura é a soma dos filhos, sem proporção. */
export interface ChartVerticalSplit extends ChartSplitBase {
  direction: 'vertical'
}

/** Lado a lado: `ratio` é a fração da largura ocupada por `children[0]`. */
export interface ChartHorizontalSplit extends ChartSplitBase {
  direction: 'horizontal'
  ratio:     number
}

export type ChartSplit = ChartVerticalSplit | ChartHorizontalSplit

export type ChartLayout = ChartPanel | ChartSplit

export interface UIState {
  originalMapCollapsed: boolean
  referenceCollapsed:   boolean
  referenceSource:      'file' | 'ecu'
  mapaAnalysisMode:     MapaAnalysisMode
  datalogTab:           DatalogTab
  /** Última aba aberta em Mapa (o destino "Mapas" reabre nela). */
  mapaTab:              MapaTab
  /** Último item aberto em Combustível, Ignição e Boost (`''` = o primeiro). */
  veItem:               string
  ignitionItem:         string
  boostItem:            string
  /** Última seção aberta em "Ajustes do motor". */
  motorSection:         MotorSection
  /** Última tela aberta dentro de Telemetria. */
  telemetryScreen:      TelemetryScreen
  columnVisibility:     Record<string, boolean>
  chartLayout:          ChartLayout
  chartSidebarOpen:     boolean
}
