/** A tabela de pressão alvo e o eixo RPM da aba Boost (capability `mapa-boost`). */
import type { CellChange } from './mapEditOps'
import type { AxisNames } from '@/components/MapChart/axisNames'
import { FIELD, GEARS, GEAR_NAMES, RPM_POINTS, targetKey, toRaw, toShown } from './mapSettings'
import type { SettingsValues } from '@/types/map'

const COLUMNS = Array.from({ length: RPM_POINTS }, (_, i) => i)

/** Como no software oficial, a 6ª marcha fica em cima e a "N + 1ª" embaixo. */
export const gearOfRow = (row: number) => GEARS - 1 - row
export const TARGET_ROWS = Array.from({ length: GEARS }, (_, row) => GEAR_NAMES[gearOfRow(row)])

/** A "marcha" de uma linha como número (6 a 1), descendente como o MAP nos outros mapas. */
export const GEAR_ROWS = TARGET_ROWS.map((_, row) => gearOfRow(row) + 1)

export const targetAxes = (rpmKnown: boolean): AxisNames => ({
  rowName: 'Marcha', rowShort: 'Marcha', rowCorner: 'Mar', rowUnit: '', rowTitle: gear => GEAR_NAMES[gear - 1] ?? '',
  colName: rpmKnown ? 'RPM' : 'Pto',
})

export const targetCells = (values: SettingsValues): number[][] =>
  TARGET_ROWS.map((_, row) => COLUMNS.map(i => {
    const key = targetKey(gearOfRow(row), i)
    return toShown(FIELD[key], values[key])
  }))

export const targetPatch = (changes: CellChange[]): SettingsValues =>
  Object.fromEntries(changes.map(c => {
    const key = targetKey(gearOfRow(c.row), c.col)
    return [key, toRaw(FIELD[key], c.value)]
  }))

/** Os pontos do eixo RPM do mapa carregado; as linhas de boost não têm eixo próprio. */
export function rpmColumns(axis: number[] | undefined): { labels: number[]; known: boolean } {
  const known = axis?.length === RPM_POINTS
  return { labels: known ? axis! : COLUMNS.map(i => i + 1), known }
}
