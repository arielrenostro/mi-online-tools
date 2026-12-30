import type { MapModel, TableId, TableOrigin } from '@/types/map'
import { tableCells } from '@/utils/mapImport'

export interface MapInfo {
  name:        string
  rpmCount:    number
  mapCount:    number
  rpmMin:      number
  rpmMax:      number
  mapMin:      number
  mapMax:      number
  /** Por tabela: origem e células que diferem do valor importado; `null` = não carregada. */
  tables: Record<TableId, { origin: TableOrigin | null; edited: number } | null>
}

/** Quantas células de `editable` diferem de `original` (tabelas de mesmo formato). */
export function countEditedCells(editable: number[][], original: number[][]): number {
  let n = 0
  for (let r = 0; r < original.length; r++) {
    for (let c = 0; c < original[r].length; c++) {
      if (editable[r]?.[c] !== original[r][c]) n++
    }
  }
  return n
}

/** Resumo exibido na aba Arquivo; faixas via min/max, sem depender da ordem dos breakpoints. */
export function summarizeMap(
  originalMap: MapModel,
  editableMap: number[][] | null,
  editableIgnitionMap: number[][] | null,
  editableLambdaMap: number[][] | null,
): MapInfo {
  const { rpmBreakpoints: rpm, mapBreakpoints: map } = originalMap
  const table = (id: TableId, editable: number[][] | null) => {
    const original = tableCells(originalMap, id)
    return original
      ? { origin: originalMap.origins[id] ?? null, edited: editable ? countEditedCells(editable, original) : 0 }
      : null
  }
  return {
    name:     originalMap.name,
    rpmCount: rpm.length,
    mapCount: map.length,
    rpmMin:   Math.min(...rpm),
    rpmMax:   Math.max(...rpm),
    mapMin:   Math.min(...map),
    mapMax:   Math.max(...map),
    tables: {
      ve:       table('ve', editableMap),
      ignition: table('ignition', editableIgnitionMap),
      lambda:   table('lambda', editableLambdaMap),
    },
  }
}
