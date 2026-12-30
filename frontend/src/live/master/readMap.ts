/** Lê eixos e tabelas do mapa da ECU pelas mesmas linhas do CSV de mapa. */
import { parseMapText } from '@/parsers/mapParser'
import type { ParsedMapFile, TableId } from '@/types/map'
import type { Ask } from './exchange'

const LETTERS: Record<TableId, string> = { ve: 'F', ignition: 'I', lambda: 'A' }
const LINE_VALUES = 16

export type Progress = (done: number, total: number) => void

function valid(line: string | null): line is string {
  const values = line?.split(';').slice(1).filter(Boolean)
  return values?.length === LINE_VALUES && values.every(v => /^-?\d+$/.test(v))
}

/** Uma tabela só entra se todas as linhas vierem; sem os dois eixos, nada entra. */
export async function readMap(ask: Ask, tables: TableId[], onProgress: Progress): Promise<ParsedMapFile> {
  const total = 2 + tables.length * LINE_VALUES
  let done = 0
  const read = async (code: string) => {
    const line = await ask(code)
    onProgress(++done, total)
    return valid(line) ? line : null
  }

  const lines: string[] = []
  for (const code of ['#I20', '#I21']) {
    const line = await read(code)
    if (!line) throw new Error('A ECU não respondeu os eixos RPM/MAP. Nada foi aplicado.')
    lines.push(line)
  }

  const failed: TableId[] = []
  let silent = 0
  for (const id of tables) {
    const rows: string[] = []
    // Três tabelas seguidas sem resposta: a ECU calou, não adianta esperar cada linha.
    for (let row = 1; row <= LINE_VALUES && silent < 3; row++) {
      const line = await read(`#${LETTERS[id]}${String(row).padStart(2, '0')}`)
      if (!line) { silent++; break }
      silent = 0
      rows.push(line)
    }
    if (rows.length === LINE_VALUES) lines.push(...rows)
    else failed.push(id)
  }
  if (failed.length === tables.length) throw new Error('A ECU não respondeu a tabela pedida. Nada foi aplicado.')

  return { ...parseMapText(lines.join('\n'), 'ECU'), incomplete: failed, source: 'ecu' }
}
