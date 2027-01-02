/** O mapa salvo por versões anteriores (um `originalModel` só) vira referências e edição. */
import type { MapModel, SettingsReference, TableId, TableOrigin } from '@/types/map'
import { TABLE_IDS, tableCells } from '@/utils/mapImport'
import { isPartialBase } from '@/utils/mapExporter'
import { axesOf } from '@/utils/mapReference'
import {
  CURVE_IDS, GROUP_IDS, SETTINGS_VERSION, groupsFromLines, linesFromCsv, mergeSettings, type EditSettings, type Lines,
} from '@/utils/mapSettings'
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

/**
 * Os grupos que ainda não existiam para um mapa salvo na versão `saved`; sem versão, todos. Um grupo
 * deixado de fora numa importação continua fora.
 */
function newGroups(saved: number | undefined) {
  if (saved === undefined) return GROUP_IDS
  return saved < 3 ? CURVE_IDS : []
}

/** Os grupos novos que a referência não tem, tirados das linhas que ela guarda. */
function completed(
  reference: SettingsReference | null, lines: Lines, origin: TableOrigin, saved: number | undefined,
): SettingsReference | null {
  const found = groupsFromLines(lines)
  const missing: EditSettings = Object.fromEntries(
    newGroups(saved).filter(g => found[g] && !reference?.values[g]).map(g => [g, found[g]!]))
  return mergeSettings(reference, missing, origin)
}

/**
 * Mapa salvo antes de um grupo de ajustes existir: as referências o ganham das linhas que já guardam
 * (a de arquivo, do arquivo base; a da ECU, das linhas lidas). A edição, não.
 */
function withSettings(entry: MapDBEntry): MapDBEntry {
  if (entry.settingsVersion === SETTINGS_VERSION) return entry
  const { fileMap, fileSettings = null, ecuSettings = null } = entry
  const next = { ...entry }
  if (fileMap) {
    const origin = Object.values(fileSettings?.origins ?? {})[0]
      ?? { kind: 'file' as const, fileName: fileMap.name, importedAt: entry.savedAt }
    next.fileSettings = completed(fileSettings, linesFromCsv(fileMap.rawLines), origin, entry.settingsVersion)
  }
  if (ecuSettings) {
    const origin = Object.values(ecuSettings.origins)[0] ?? { kind: 'ecu' as const, readAt: entry.savedAt }
    next.ecuSettings = completed(ecuSettings, ecuSettings.lines, origin, entry.settingsVersion)
  }
  return next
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
