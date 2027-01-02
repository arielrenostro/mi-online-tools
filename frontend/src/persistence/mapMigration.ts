/** O mapa salvo por versões anteriores (um `originalModel` só) vira referências e edição. */
import type { MapModel, TableId, TableOrigin } from '@/types/map'
import { TABLE_IDS, tableCells } from '@/utils/mapImport'
import { isPartialBase } from '@/utils/mapExporter'
import { axesOf } from '@/utils/mapReference'
import { groupsFromLines, linesFromCsv, mergeSettings } from '@/utils/mapSettings'
import type { LegacyMapDBEntry, MapDBEntry } from './db'

const CELLS_KEY = { ve: 'cells', ignition: 'ignitionCells', lambda: 'lambdaCells' } as const
const AXIS_LINE = /^\s*#I2[01]\b/

/** Só as tabelas vindas de `kind`; `null` quando não há nenhuma. */
function only(model: MapModel, kind: TableOrigin['kind']): MapModel | null {
  const keep = TABLE_IDS.filter(id => tableCells(model, id) !== null && model.origins[id]?.kind === kind)
  const next: MapModel = { ...model, origins: {} }
  for (const id of TABLE_IDS as TableId[]) {
    if (keep.includes(id)) next.origins[id] = model.origins[id]
    else next[CELLS_KEY[id]] = null
  }
  return keep.length > 0 ? next : null
}

/** Mapa salvo antes dos ajustes: a referência de arquivo os ganha do arquivo base; a edição, não. */
function withSettings(entry: MapDBEntry): MapDBEntry {
  const { fileMap } = entry
  if (entry.fileSettings !== undefined || !fileMap) return entry
  const origin = { kind: 'file' as const, fileName: fileMap.name, importedAt: entry.savedAt }
  return { ...entry, fileSettings: mergeSettings(null, groupsFromLines(linesFromCsv(fileMap.rawLines)), origin) }
}

export function migrateMapEntry(entry: MapDBEntry | LegacyMapDBEntry): MapDBEntry {
  if (!('originalModel' in entry)) return withSettings(entry)
  let model = entry.originalModel
  // Mapa salvo antes das origens: as três tabelas vieram do arquivo salvo.
  if (!model.origins) {
    const origin = { kind: 'file' as const, fileName: model.name, importedAt: entry.savedAt }
    model = { ...model, origins: { ve: origin, ignition: origin, lambda: origin } }
  }

  let fileMap = only(model, 'file')
  // O arquivo base continua servindo à exportação mesmo que todas as tabelas tenham vindo da ECU.
  if (!fileMap && !isPartialBase(model.rawLines)) {
    fileMap = { ...model, cells: null, ignitionCells: null, lambdaCells: null, origins: {} }
  }
  const ecu = only(model, 'ecu')

  return withSettings({
    fileMap,
    ecuMap: ecu && { ...ecu, name: 'ECU', rawLines: ecu.rawLines.filter(line => AXIS_LINE.test(line)) },
    axes: axesOf(model),
    editableCells:         entry.editableCells         ?? model.cells,
    editableIgnitionCells: entry.editableIgnitionCells ?? model.ignitionCells,
    editableLambdaCells:   entry.editableLambdaCells   ?? model.lambdaCells,
    savedAt: entry.savedAt,
  })
}
