import type { Axes, SettingsGroupId } from '@/types/map'
import {
  GROUP_IDS, GROUP_LINES, SETTINGS_CODES, formatLine, parseSettingsLine, patchLine, type EditSettings, type Lines,
} from './mapSettings'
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
  axes:                   Axes | null,
  editableCells:          number[][] | null,
  editableIgnitionCells?: number[][] | null,
  editableLambdaCells?:   number[][] | null,
  settings:               EditSettings = {},
  /** Linhas `#X` lidas da ECU, usadas quando o arquivo base não as tem. */
  ecuLines:               Lines = {},
): string {
  const tables: Record<string, number[][] | null> = {
    F: editableCells, I: editableIgnitionCells ?? null, A: editableLambdaCells ?? null,
  }
  const written = new Set<string>()
  // O arquivo vem ascendente por MAP; a representação interna, descendente.
  const axisValues: Record<string, number[]> = axes
    ? { '#I20': axes.rpmBreakpoints, '#I21': [...axes.mapBreakpoints].reverse() }
    : {}
  const editedCodes = settingsCodes(settings)
  const out = rawLines.map(line => {
    const code  = line.trim().split(';')[0]?.trim() ?? ''
    if (code in axisValues) {
      written.add(code)
      // Linha igual fica como está no arquivo base.
      const same = line.trim().split(';').slice(1).filter(Boolean).map(Number).join() === axisValues[code].join()
      return same ? line : `${code};${axisValues[code].join(';')}`
    }
    if (editedCodes.includes(code)) {
      const block = parseSettingsLine(line, code)
      if (!block) return line
      written.add(code)
      const next = patchLine(code, block, settings)
      // Linha igual fica como está no arquivo base.
      return next.join() === block.join() ? line : formatLine(code, next)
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
  for (const code of editedCodes) {
    if (!written.has(code) && ecuLines[code]) missing.push(formatLine(code, patchLine(code, ecuLines[code], settings)))
  }
  if (missing.length > 0) {
    // Antes das linhas vazias do fim, para o arquivo continuar terminando como o base.
    let end = out.length
    while (end > 0 && out[end - 1].trim() === '') end--
    out.splice(end, 0, ...missing)
  }
  return out.join('\n')
}

const settingsCodes = (edit: EditSettings) =>
  SETTINGS_CODES.filter(code => GROUP_IDS.some(g => edit[g] && GROUP_LINES[g].includes(code)))

/** Grupos em edição sem alguma linha, nem no arquivo base nem lida da ECU: não saem no CSV. */
export function unexportedGroups(rawLines: string[], edit: EditSettings, ecuLines: Lines): SettingsGroupId[] {
  const inBase = new Set(rawLines.filter(l => {
    const code = l.trim().split(';')[0]
    return SETTINGS_CODES.includes(code) && parseSettingsLine(l, code)
  }).map(l => l.trim().split(';')[0]))
  return GROUP_IDS.filter(g => edit[g] && !GROUP_LINES[g].every(code => inBase.has(code) || ecuLines[code]))
}

/** A base só tem eixos e tabelas (mapa lido da ECU): o CSV exportado não é um mapa completo. */
export function isPartialBase(rawLines: string[]): boolean {
  return rawLines.every(line => {
    const code = line.trim().split(';')[0]?.trim() ?? ''
    return code === '' || code === '#I20' || code === '#I21' || ROW_CODE.test(code) || SETTINGS_CODES.includes(code)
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
