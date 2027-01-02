/**
 * De onde a edição parte enquanto nada foi mudado: a referência mostrada, ou os valores em branco.
 * A tela desenha isto e o store grava a partir disto na primeira alteração.
 */
import { STANDARD_AXES, blankCells, blankValues } from './blankMap'
import { tableCells } from './mapImport'
import { axesOf, referenceSource, sameAxes } from './mapReference'
import type { Axes, MapModel, ReferenceSource, SettingsGroupId, SettingsReference, SettingsValues, TableId } from '@/types/map'

export interface TableBase {
  cells: number[][]
  axes:  Axes
  /** `false` = em branco. */
  fromReference: boolean
}

interface MapSources {
  fileMap: MapModel | null
  ecuMap:  MapModel | null
  axes:    Axes | null
}

export function tableBase({ fileMap, ecuMap, axes }: MapSources, table: TableId, preferred: ReferenceSource): TableBase {
  const source = referenceSource(fileMap, ecuMap, table, preferred)
  const reference = source === 'ecu' ? ecuMap : source === 'file' ? fileMap : null
  // Uma referência com outros pontos que os da edição não serve de partida.
  if (reference && (!axes || sameAxes(axes, reference))) {
    return { cells: tableCells(reference, table)!, axes: axes ?? axesOf(reference), fromReference: true }
  }
  const other = fileMap ?? ecuMap
  const on = axes ?? (other ? axesOf(other) : STANDARD_AXES)
  return { cells: blankCells(table, on), axes: on, fromReference: false }
}

interface SettingsSources {
  fileSettings: SettingsReference | null
  ecuSettings:  SettingsReference | null
}

export function groupBase(
  { fileSettings, ecuSettings }: SettingsSources, group: SettingsGroupId, preferred: ReferenceSource,
): SettingsValues {
  const values = { file: fileSettings?.values[group], ecu: ecuSettings?.values[group] }
  return values[preferred] ?? values[preferred === 'file' ? 'ecu' : 'file'] ?? blankValues(group)
}
