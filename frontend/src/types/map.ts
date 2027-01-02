export type TableId = 've' | 'ignition' | 'lambda'

/** De onde veio o conteúdo de uma tabela. */
export type TableOrigin =
  | { kind: 'file'; fileName: string; importedAt: number }
  | { kind: 'ecu'; readAt: number }

/** O que um CSV de mapa, ou uma leitura da ECU, oferece antes de entrar no mapa. */
export interface ParsedMapFile {
  name:           string
  rpmBreakpoints: number[]
  mapBreakpoints: number[]                             // descending, como no MapModel
  tables:         Partial<Record<TableId, number[][]>> // só as tabelas completas
  incomplete:     TableId[]
  rawLines:       string[]
  settings?:      Partial<Record<SettingsGroupId, SettingsValues>>
  /** Linhas `#X` inteiras, por código. */
  settingsLines?: Record<string, number[]>
  /** Grupos pedidos à ECU e não respondidos. */
  incompleteSettings?: SettingsGroupId[]
  /** Ausente = arquivo. */
  source?:        'ecu'
}

export interface MapModel {
  name:           string           // arquivo base (o último que substituiu o mapa inteiro)
  rpmBreakpoints: number[]         // ascending
  mapBreakpoints: number[]         // descending — index 0 = highest MAP (kPa). See mapParser.ts.
  cells:          number[][] | null // VE fuel cells (#F01–#F16); cells[0] = highest MAP row
  ignitionCells:  number[][] | null // ignition cells (#I01–#I16); same row order as cells
  lambdaCells:    number[][] | null // lambda target cells (#A01–#A16); same row order as cells
  origins:        Partial<Record<TableId, TableOrigin>>
  rawLines:       string[]         // linhas do arquivo base (ordem do arquivo, ascendente), para exportar
}

export type Axes = Pick<MapModel, 'rpmBreakpoints' | 'mapBreakpoints'>

/** Curvas de compensação de combustível e de ignição: cada uma é um grupo de ajustes de uma linha. */
export type CurveId = 'fuelClt' | 'fuelIat' | 'fuelStart' | 'deadTime' | 'ignClt' | 'ignIat' | 'dwell'
/** Controle de boost: um grupo por item da aba Boost. */
export type BoostGroupId = 'boostTarget' | 'boostRpm' | 'boostOver' | 'boostControl'
export type SettingsGroupId =
  'fuel' | 'start' | 'acceleration' | 'rpm' | 'sensors' | 'other' | 'pedal' | CurveId | BoostGroupId
/** Campos de um grupo de ajustes, nas unidades do arquivo. */
export type SettingsValues = Record<string, number>

/** Ajustes de uma referência (ECU ou arquivo); não dependem dos eixos RPM/MAP. */
export interface SettingsReference {
  values:  Partial<Record<SettingsGroupId, SettingsValues>>
  origins: Partial<Record<SettingsGroupId, TableOrigin>>
  /** Linhas inteiras lidas da ECU, para exportar quando o arquivo base não as tem. */
  lines:   Record<string, number[]>
}

export type ReferenceSource = 'file' | 'ecu'

export type MapType = 'fuel_ve' | 'ignition' | 'lambda' | 'boost'
