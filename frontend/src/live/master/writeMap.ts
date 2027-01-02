/** Grava eixos e tabelas na RAM da ECU pelas mesmas linhas do CSV de mapa, e salva a RAM na memória. */
import type { Axes, TableId } from '@/types/map'
import type { Ask } from './exchange'
import type { Progress } from './readMap'
import { commitSettings, prepareSettings, settingsSteps, type SettingsWriteResult } from './writeSettings'
import type { EditSettings } from '@/utils/mapSettings'

const LETTERS: Record<TableId, string> = { ve: 'F', ignition: 'I', lambda: 'A' }
export const WRITE_SIZE = 16

export interface WriteRequest {
  axes:   Axes
  /** Linhas na ordem interna: maior MAP primeiro. */
  tables: Partial<Record<TableId, number[][]>>
  /** Ajustes a gravar junto; as linhas deles são conferidas antes de qualquer escrita. */
  settings?: EditSettings
}

export interface WriteResult {
  /** Os dois eixos confirmados; sem eles nenhuma linha de tabela é enviada. */
  axes: boolean
  /** Linhas confirmadas: índice interno → valores. */
  rows: Partial<Record<TableId, Map<number, number[]>>>
  /** Comandos sem confirmação (`#F03`…). */
  failed: string[]
  settings?: SettingsWriteResult
}

export const fitsEcu = ({ rpmBreakpoints, mapBreakpoints }: Axes) =>
  rpmBreakpoints.length === WRITE_SIZE && mapBreakpoints.length === WRITE_SIZE

/** A linha só vale quando o eco traz os mesmos valores. */
function echoes(line: string | null, values: number[]): boolean {
  return line?.split(';').slice(1).filter(Boolean).map(Number).join() === values.join()
}

export async function writeMap(ask: Ask, { axes, tables, settings = {} }: WriteRequest, onProgress: Progress): Promise<WriteResult> {
  const ids = Object.keys(tables) as TableId[]
  const total = 2 + ids.length * WRITE_SIZE + settingsSteps(settings)
  let done = 0
  const step = () => onProgress(++done, total)
  const plan = await prepareSettings(ask, settings, step)
  const result: WriteResult = { axes: false, rows: {}, failed: [] }

  const write = async (code: string, values: number[]) => {
    const ok = echoes(await ask(`${code};${values.join(';')}`), values)
    step()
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
  if (plan.length > 0) result.settings = await commitSettings(ask, plan, step)
  return result
}

/** `#D04`: grava a RAM inteira na memória; `false` sem o eco. */
export async function saveMemory(ask: Ask): Promise<boolean> {
  return await ask('#D04') !== null
}
