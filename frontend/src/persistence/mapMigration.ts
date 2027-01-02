/** O mapa salvo por versões anteriores (um `originalModel` só) vira referências e edição. */
import type { MapModel, SettingsReference, SettingsValues, TableId, TableOrigin } from '@/types/map'
import { TABLE_IDS, tableCells } from '@/utils/mapImport'
import { isPartialBase } from '@/utils/mapExporter'
import { axesOf } from '@/utils/mapReference'
import {
  BOOST_IDS, CURVE_IDS, GROUP_IDS, SETTINGS_VERSION, gearSpeedKey, groupFields, groupsFromLines, linesFromCsv, mergeSettings,
  type EditSettings, type Lines,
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
  const boost = saved < 5 ? BOOST_IDS : saved < 6 ? (['boostOver'] as const) : []
  const pedal = saved < 7 ? (['pedal'] as const) : []
  return [...(saved < 3 ? CURVE_IDS : []), ...boost, ...pedal]
}

/** Câmbio salvo antes das velocidades por marcha: só com o divisor. */
const lacksSpeeds = (values: SettingsValues | undefined) => !!values && values[gearSpeedKey(1)] === undefined

/** Os grupos novos que a referência não tem, tirados das linhas que ela guarda. */
function completed(
  reference: SettingsReference | null, lines: Lines, origin: TableOrigin, saved: number | undefined,
): SettingsReference | null {
  const found = groupsFromLines(lines)
  const missing: EditSettings = Object.fromEntries(
    newGroups(saved).filter(g => found[g] && !reference?.values[g]).map(g => [g, found[g]!]))
  return mergeSettings(reference, missing, origin)
}

/** Câmbio sem velocidades as ganha das linhas da referência, na mesma origem; sem a `#G02`, sai. */
function withGearSpeeds(reference: SettingsReference | null, lines: Lines): SettingsReference | null {
  if (!reference || !lacksSpeeds(reference.values.other)) return reference
  const { other: _, ...values } = reference.values
  const { other: origin, ...origins } = reference.origins
  const without = { ...reference, values, origins }
  const { other } = groupsFromLines(lines)
  return other ? mergeSettings(without, { other }, origin!) : without
}

/** A edição de Câmbio mantém o divisor e pega as velocidades da primeira fonte com a `#G02`. */
function editWithGearSpeeds(edit: EditSettings, sources: Lines[]): EditSettings {
  if (!lacksSpeeds(edit.other)) return edit
  const { other, ...rest } = edit
  const block = sources.find(lines => lines['#G02'])?.['#G02']
  if (!block) return rest
  const speeds = groupFields('other').filter(f => f.line === '#G02').map(f => [f.key, block[f.pos - 1]])
  return { ...rest, other: { ...other, ...Object.fromEntries(speeds) } }
}

/**
 * Mapa salvo antes de um grupo de ajustes (ou de um campo) existir: as referências o ganham das linhas
 * que já guardam (a de arquivo, do arquivo base; a da ECU, das linhas lidas). A edição só ganha os
 * campos novos de um grupo que já tinha.
 */
function withSettings(entry: MapDBEntry): MapDBEntry {
  if (entry.settingsVersion === SETTINGS_VERSION) return entry
  const { fileMap, fileSettings = null, ecuSettings = null, editSettings } = entry
  const next = { ...entry }
  const fileLines = fileMap ? linesFromCsv(fileMap.rawLines) : {}
  if (fileMap) {
    const origin = Object.values(fileSettings?.origins ?? {})[0]
      ?? { kind: 'file' as const, fileName: fileMap.name, importedAt: entry.savedAt }
    next.fileSettings = completed(withGearSpeeds(fileSettings, fileLines), fileLines, origin, entry.settingsVersion)
  }
  if (ecuSettings) {
    const origin = Object.values(ecuSettings.origins)[0] ?? { kind: 'ecu' as const, readAt: entry.savedAt }
    next.ecuSettings = completed(
      withGearSpeeds(ecuSettings, ecuSettings.lines), ecuSettings.lines, origin, entry.settingsVersion)
  }
  if (editSettings) next.editSettings = editWithGearSpeeds(editSettings, [fileLines, ecuSettings?.lines ?? {}])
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
