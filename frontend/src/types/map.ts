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

export type ReferenceSource = 'file' | 'ecu'

export type MapType = 'fuel_ve' | 'ignition' | 'lambda' | 'boost'
