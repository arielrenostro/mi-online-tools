/** As referências (arquivo e ECU) e o que copiar delas para a edição faz. */
import type { Axes, MapModel, ParsedMapFile, ReferenceSource, SettingsGroupId, TableId } from '@/types/map'
import { GROUP_NAMES } from './mapSettings'
import { breakpointsEqual } from '@/types/correction'
import { TABLE_IDS, TABLE_NAMES, mergeImport, tableCells } from './mapImport'

export const SOURCE_NAMES: Record<ReferenceSource, string> = { ecu: 'ECU', file: 'Arquivo' }

export type EditTables = Record<TableId, number[][] | null>

export const axesOf = (m: Axes): Axes => ({ rpmBreakpoints: m.rpmBreakpoints, mapBreakpoints: m.mapBreakpoints })

export function sameAxes(a: Axes, b: Axes): boolean {
  return breakpointsEqual(
    { map: a.mapBreakpoints, rpm: a.rpmBreakpoints },
    { map: b.mapBreakpoints, rpm: b.rpmBreakpoints },
  )
}

const sameSize = (a: Axes, b: Axes) =>
  a.rpmBreakpoints.length === b.rpmBreakpoints.length && a.mapBreakpoints.length === b.mapBreakpoints.length

/** A origem que vale para uma tabela: a escolhida, ou a outra quando a escolhida não a tem. */
export function referenceSource(
  fileMap: MapModel | null, ecuMap: MapModel | null, id: TableId, preferred: ReferenceSource,
): ReferenceSource | null {
  const has = (source: ReferenceSource) => {
    const map = source === 'file' ? fileMap : ecuMap
    return map !== null && tableCells(map, id) !== null
  }
  const other: ReferenceSource = preferred === 'file' ? 'ecu' : 'file'
  return has(preferred) ? preferred : has(other) ? other : null
}

/**
 * Uma leitura completa de tabelas entra na referência ECU. Com outros eixos, as tabelas guardadas que
 * não foram lidas saem: os pontos delas não existem mais.
 */
export function mergeReading(current: MapModel | null, file: ParsedMapFile, now: number): MapModel {
  const base = current && sameAxes(current, file) ? current : null
  return mergeImport(base, file, ['axes', ...TABLE_IDS.filter(id => file.tables[id])], now)
}

export interface CopyPlan {
  /** Tabelas da seleção que a referência tem. */
  tables: TableId[]
  /** A edição passa a ter os eixos da referência, diferentes dos atuais. */
  changesAxes: boolean
  /** Outra quantidade de pontos: o que já foi editado e não vem na cópia não cabe. */
  resizes: boolean
  /** Editadas, fora da cópia, que ficam nos eixos novos. */
  moved: TableId[]
  /** Editadas, fora da cópia, que saem da edição. */
  removed: TableId[]
}

export function planCopy(axes: Axes | null, edit: EditTables, ref: MapModel, ids: TableId[]): CopyPlan {
  const tables = ids.filter(id => tableCells(ref, id) !== null)
  const changesAxes = axes !== null && !sameAxes(axes, ref)
  const resizes = axes !== null && !sameSize(axes, ref)
  const others = TABLE_IDS.filter(id => !tables.includes(id) && edit[id] !== null)
  return {
    tables,
    changesAxes,
    resizes,
    moved:   changesAxes && !resizes ? others : [],
    removed: resizes ? others : [],
  }
}

const names = (ids: TableId[]) => ids.map(id => TABLE_NAMES[id]).join(', ')

/** O texto da confirmação da cópia. */
export function copyMessage(plan: CopyPlan, source: ReferenceSource, groups: SettingsGroupId[] = []): string {
  const copied = [...plan.tables.map(id => TABLE_NAMES[id]), ...groups.map(g => GROUP_NAMES[g])].join(', ')
  const parts = [`A edição de ${copied} passa a ter os valores da referência ${SOURCE_NAMES[source]}.`]
  if (plan.changesAxes) parts.push('Os eixos RPM/MAP da edição passam a ser os da referência.')
  if (plan.moved.length > 0) parts.push(`${names(plan.moved)}: os valores ficam e passam a valer nos eixos novos.`)
  if (plan.removed.length > 0) parts.push(`${names(plan.removed)}: saem da edição, porque a quantidade de pontos é outra.`)
  return parts.join(' ')
}
