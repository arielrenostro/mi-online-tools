import type { ParsedMapFile, TableId } from '@/types/map'
import { groupsFromLines, linesFromCsv } from '@/utils/mapSettings'

export async function parseMapClient(file: File): Promise<ParsedMapFile> {
  const text = await file.text()
  return parseMapText(text, file.name)
}

const ROW_CODE = /^#([FIA])(0[1-9]|1[0-6])$/
const TABLE_BY_LETTER: Record<string, TableId> = { F: 've', I: 'ignition', A: 'lambda' }

export function parseMapText(text: string, name: string): ParsedMapFile {
  const rawLines = text.split(/\r?\n/)
  let rpmBreakpoints: number[] = []
  let mapBreakpoints: number[] = []
  const rows: Record<TableId, Map<number, number[]>> = { ve: new Map(), ignition: new Map(), lambda: new Map() }

  for (const line of rawLines) {
    const trimmed = line.trim()
    if (!trimmed) continue

    const parts  = trimmed.split(';')
    const code   = parts[0].trim()
    const values = () => parts.slice(1).filter(Boolean).map(Number)
    const row    = ROW_CODE.exec(code)

    if (code === '#I20')      rpmBreakpoints = values()
    else if (code === '#I21') mapBreakpoints = values()
    else if (row)             rows[TABLE_BY_LETTER[row[1]]].set(parseInt(row[2], 10) - 1, values())
  }

  if (rpmBreakpoints.length === 0) throw new Error('Breakpoints de RPM (#I20) não encontrados.')
  if (mapBreakpoints.length === 0) throw new Error('Breakpoints de MAP (#I21) não encontrados.')

  const tables: ParsedMapFile['tables'] = {}
  const incomplete: TableId[] = []

  for (const id of ['ve', 'ignition', 'lambda'] as const) {
    const found = mapBreakpoints.map((_, i) => rows[id].get(i))
    if (found.every(row => row === undefined)) continue
    const complete = found.every(row =>
      row !== undefined && row.length === rpmBreakpoints.length && row.every(Number.isFinite))
    // O arquivo vem sempre ascendente por MAP (índice 0 = menor kPa), formato exigido pelo CSV do
    // MasterInjection. A representação interna é descendente (maior MAP no topo, como na tabela): a
    // inversão acontece uma única vez, aqui, e `mapExporter.ts` a desfaz ao escrever o CSV.
    if (complete) tables[id] = (found as number[][]).reverse()
    else incomplete.push(id)
  }

  if (Object.keys(tables).length === 0) throw new Error('Nenhuma tabela completa (VE, Ignição ou Lambda alvo) no arquivo.')

  const settingsLines = linesFromCsv(rawLines)
  return {
    name, rpmBreakpoints, mapBreakpoints: [...mapBreakpoints].reverse(), tables, incomplete, rawLines,
    settings: groupsFromLines(settingsLines), settingsLines,
  }
}
