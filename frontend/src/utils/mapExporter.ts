import type { Axes } from '@/types/map'
// `editableCells`/`editableIgnitionCells`/`editableLambdaCells` estão em ordem
// descendente por MAP (índice 0 = maior kPa — ver `mapParser.ts`), enquanto o
// arquivo (`#Fnn`/`#Inn`/`#Ann`) é sempre ascendente (`#F01` = menor kPa). O
// índice de arquivo (`idx = #Fnn - 1`) precisa ser espelhado antes de indexar
// os arrays internos.
function fileIdxToInternal(idx: number, length: number): number {
  return length - 1 - idx
}

const ROW_CODE = /^#([FIA])(0[1-9]|1[0-6])$/

/**
 * As linhas do arquivo base com os valores atuais das tabelas carregadas. Tabela não carregada
 * (`null`) fica como no arquivo base; linhas que o base não tem são acrescentadas no fim.
 */
export function exportMapCsv(
  rawLines:               string[],
  axes:                   Axes,
  editableCells:          number[][] | null,
  editableIgnitionCells?: number[][] | null,
  editableLambdaCells?:   number[][] | null,
): string {
  const tables: Record<string, number[][] | null> = {
    F: editableCells, I: editableIgnitionCells ?? null, A: editableLambdaCells ?? null,
  }
  const written = new Set<string>()
  // O arquivo vem ascendente por MAP; a representação interna, descendente.
  const axisValues: Record<string, number[]> = {
    '#I20': axes.rpmBreakpoints, '#I21': [...axes.mapBreakpoints].reverse(),
  }
  const out = rawLines.map(line => {
    const code  = line.trim().split(';')[0]?.trim() ?? ''
    if (code in axisValues) {
      written.add(code)
      // Linha igual fica como está no arquivo base.
      const same = line.trim().split(';').slice(1).filter(Boolean).map(Number).join() === axisValues[code].join()
      return same ? line : `${code};${axisValues[code].join(';')}`
    }
    const match = ROW_CODE.exec(code)
    if (!match) return line
    const cells = tables[match[1]]
    const idx   = parseInt(match[2], 10) - 1
    if (!cells || idx >= cells.length) return line
    written.add(code)
    return `${code};${cells[fileIdxToInternal(idx, cells.length)].join(';')}`
  })

  const missing: string[] = Object.entries(axisValues)
    .filter(([code]) => !written.has(code))
    .map(([code, values]) => `${code};${values.join(';')}`)
  for (const [letter, cells] of Object.entries(tables)) {
    cells?.forEach((_, idx) => {
      const code = `#${letter}${String(idx + 1).padStart(2, '0')}`
      if (!written.has(code)) missing.push(`${code};${cells[fileIdxToInternal(idx, cells.length)].join(';')}`)
    })
  }
  if (missing.length > 0) {
    // Antes das linhas vazias do fim, para o arquivo continuar terminando como o base.
    let end = out.length
    while (end > 0 && out[end - 1].trim() === '') end--
    out.splice(end, 0, ...missing)
  }
  return out.join('\n')
}

/** A base só tem eixos e tabelas (mapa lido da ECU): o CSV exportado não é um mapa completo. */
export function isPartialBase(rawLines: string[]): boolean {
  return rawLines.every(line => {
    const code = line.trim().split(';')[0]?.trim() ?? ''
    return code === '' || code === '#I20' || code === '#I21' || ROW_CODE.test(code)
  })
}

export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
