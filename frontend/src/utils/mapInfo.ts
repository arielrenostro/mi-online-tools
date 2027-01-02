import type { Axes, MapModel, SettingsGroupId, SettingsReference, TableId } from '@/types/map'
import { GROUP_IDS, type EditSettings } from '@/utils/mapSettings'
import { TABLE_IDS, tableCells } from '@/utils/mapImport'
import type { EditTables } from '@/utils/mapReference'

export interface TableInfo {
  /** "arquivo (quando)" e "ECU (quando)"; `null` = a referência não tem a tabela. */
  file:    { fileName: string; at: number } | null
  ecu:     { at: number } | null
  editing: boolean
}

export interface MapInfo {
  /** Grade da edição; `null` quando nada está em edição. */
  grid: { rpmCount: number; mapCount: number; rpmMin: number; rpmMax: number; mapMin: number; mapMax: number } | null
  tables: Record<TableId, TableInfo>
  groups: Record<SettingsGroupId, TableInfo>
}

/** Várias curvas numa linha só: há o que alguma delas tem; a origem é a da primeira. */
export function familyInfo(members: TableInfo[]): TableInfo {
  return {
    file:    members.find(m => m.file)?.file ?? null,
    ecu:     members.find(m => m.ecu)?.ecu ?? null,
    editing: members.some(m => m.editing),
  }
}

/** Resumo da aba Geral; faixas via min/max, sem depender da ordem dos breakpoints. */
export function summarizeMap(
  fileMap: MapModel | null, ecuMap: MapModel | null, axes: Axes | null, edit: EditTables,
  fileSettings: SettingsReference | null = null, ecuSettings: SettingsReference | null = null,
  editSettings: EditSettings = {},
): MapInfo {
  const group = (id: SettingsGroupId): TableInfo => {
    const file = fileSettings?.origins[id]
    const ecu = ecuSettings?.origins[id]
    return {
      file:    file?.kind === 'file' ? { fileName: file.fileName, at: file.importedAt } : null,
      ecu:     ecu?.kind === 'ecu' ? { at: ecu.readAt } : null,
      editing: !!editSettings[id],
    }
  }
  const table = (id: TableId): TableInfo => {
    const origin = (map: MapModel | null) => (map && tableCells(map, id) ? map.origins[id] : undefined)
    const file = origin(fileMap)
    const ecu = origin(ecuMap)
    return {
      file:    file?.kind === 'file' ? { fileName: file.fileName, at: file.importedAt } : null,
      ecu:     ecu?.kind === 'ecu' ? { at: ecu.readAt } : null,
      editing: edit[id] !== null,
    }
  }
  return {
    grid: axes && {
      rpmCount: axes.rpmBreakpoints.length,
      mapCount: axes.mapBreakpoints.length,
      rpmMin:   Math.min(...axes.rpmBreakpoints),
      rpmMax:   Math.max(...axes.rpmBreakpoints),
      mapMin:   Math.min(...axes.mapBreakpoints),
      mapMax:   Math.max(...axes.mapBreakpoints),
    },
    tables: Object.fromEntries(TABLE_IDS.map(id => [id, table(id)])) as MapInfo['tables'],
    groups: Object.fromEntries(GROUP_IDS.map(id => [id, group(id)])) as MapInfo['groups'],
  }
}

/**
 * A origem comum das tabelas de uma referência: `null` quando ela não tem nenhuma,
 * `'mixed'` quando as tabelas vieram de arquivos ou leituras diferentes.
 */
export function sharedOrigin<S extends 'file' | 'ecu'>(
  tables: MapInfo['tables'], source: S,
): NonNullable<TableInfo[S]> | 'mixed' | null {
  const origins = TABLE_IDS.map(id => tables[id][source]).filter(o => o !== null) as NonNullable<TableInfo[S]>[]
  if (origins.length === 0) return null
  const key = (o: NonNullable<TableInfo[S]>) => JSON.stringify(o)
  return origins.every(o => key(o) === key(origins[0])) ? origins[0] : 'mixed'
}
