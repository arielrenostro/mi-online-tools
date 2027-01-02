/** Grava eixos e tabelas na RAM da ECU pelas mesmas linhas do CSV de mapa, e salva a RAM na memória. */
import type { Axes, TableId } from '@/types/map'
import type { Ask } from './exchange'
import type { Progress } from './readMap'

const LETTERS: Record<TableId, string> = { ve: 'F', ignition: 'I', lambda: 'A' }
export const WRITE_SIZE = 16

export interface WriteRequest {
  axes:   Axes
  /** Linhas na ordem interna: maior MAP primeiro. */
  tables: Partial<Record<TableId, number[][]>>
}

export interface WriteResult {
  /** Os dois eixos confirmados; sem eles nenhuma linha de tabela é enviada. */
  axes: boolean
  /** Linhas confirmadas: índice interno → valores. */
  rows: Partial<Record<TableId, Map<number, number[]>>>
  /** Comandos sem confirmação (`#F03`…). */
  failed: string[]
}

export const fitsEcu = ({ rpmBreakpoints, mapBreakpoints }: Axes) =>
  rpmBreakpoints.length === WRITE_SIZE && mapBreakpoints.length === WRITE_SIZE

/** A linha só vale quando o eco traz os mesmos valores. */
function echoes(line: string | null, values: number[]): boolean {
  return line?.split(';').slice(1).filter(Boolean).map(Number).join() === values.join()
}

export async function writeMap(ask: Ask, { axes, tables }: WriteRequest, onProgress: Progress): Promise<WriteResult> {
  const ids = Object.keys(tables) as TableId[]
  const total = 2 + ids.length * WRITE_SIZE
  let done = 0
  const result: WriteResult = { axes: false, rows: {}, failed: [] }

  const write = async (code: string, values: number[]) => {
    const ok = echoes(await ask(`${code};${values.join(';')}`), values)
    onProgress(++done, total)
    if (!ok) result.failed.push(code)
    return ok
  }

  const rpm = await write('#I20', axes.rpmBreakpoints)
  // Na ECU a linha 01 é o menor MAP.
  const map = await write('#I21', [...axes.mapBreakpoints].reverse())
  result.axes = rpm && map
  if (!result.axes) return result

  for (const id of ids) {
    const cells = tables[id]!
    const rows = new Map<number, number[]>()
    result.rows[id] = rows
    for (let line = 1; line <= cells.length; line++) {
      const row = cells.length - line
      if (await write(`#${LETTERS[id]}${String(line).padStart(2, '0')}`, cells[row])) rows.set(row, cells[row])
    }
  }
  return result
}

/** `#D04`: grava a RAM inteira na memória; `false` sem o eco. */
export async function saveMemory(ask: Ask): Promise<boolean> {
  return await ask('#D04') !== null
}
