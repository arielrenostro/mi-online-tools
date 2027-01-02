/** Lê eixos e tabelas do mapa da ECU pelas mesmas linhas do CSV de mapa. */
import { parseMapText } from '@/parsers/mapParser'
import type { ParsedMapFile, SettingsGroupId, TableId } from '@/types/map'
import { GROUP_LINES, groupsFromLines, parseSettingsLine, type Lines } from '@/utils/mapSettings'
import type { Ask } from './exchange'

const LETTERS: Record<TableId, string> = { ve: 'F', ignition: 'I', lambda: 'A' }
const LINE_VALUES = 16

export type Progress = (done: number, total: number) => void

function valid(line: string | null): line is string {
  const values = line?.split(';').slice(1).filter(Boolean)
  return values?.length === LINE_VALUES && values.every(v => /^-?\d+$/.test(v))
}

export const settingsCodes = (groups: SettingsGroupId[]) => [...new Set(groups.flatMap(g => GROUP_LINES[g]))]

/** Os itens de boost que mostram rotações: as linhas deles não têm eixo, então o dos mapas é lido junto. */
const WITH_RPM: SettingsGroupId[] = ['boostTarget', 'boostRpm', 'boostOver']
const needsRpm = (tables: TableId[], groups: SettingsGroupId[]) =>
  tables.length === 0 && groups.some(g => WITH_RPM.includes(g))

export const readTotal = (tables: TableId[], groups: SettingsGroupId[]) =>
  (tables.length > 0 ? 2 + tables.length * LINE_VALUES : 0) + settingsCodes(groups).length
  + (needsRpm(tables, groups) ? 1 : 0)

/**
 * Uma tabela ou um grupo de ajustes só entra com todas as linhas; tabelas não entram sem os eixos.
 * Só ajustes não pede eixos, salvo o de RPM para mostrar as colunas do boost (a falta dele não falha nada).
 */
export async function readMap(
  ask: Ask, tables: TableId[], onProgress: Progress, groups: SettingsGroupId[] = [],
): Promise<ParsedMapFile> {
  const total = readTotal(tables, groups)
  let done = 0
  const request = async (code: string) => {
    const line = await ask(code)
    onProgress(++done, total)
    return line
  }
  const read = async (code: string) => {
    const line = await request(code)
    return valid(line) ? line : null
  }

  const lines: string[] = []
  const failed: TableId[] = []
  if (tables.length > 0) {
    for (const code of ['#I20', '#I21']) {
      const line = await read(code)
      if (!line) throw new Error('A ECU não respondeu os eixos RPM/MAP. Nada foi aplicado.')
      lines.push(line)
    }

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
  }

  const settingsLines: Lines = {}
  for (const code of settingsCodes(groups)) {
    const block = parseSettingsLine(await request(code), code)
    if (block) settingsLines[code] = block
  }
  const found = groupsFromLines(settingsLines)
  if (needsRpm(tables, groups)) {
    const axis = parseSettingsLine(await request('#I20'), '#I20')
    if (axis) settingsLines['#I20'] = axis
  }
  const settings = Object.fromEntries(groups.filter(g => found[g]).map(g => [g, found[g]!]))
  const incompleteSettings = groups.filter(g => !found[g])

  if (failed.length === tables.length && incompleteSettings.length === groups.length) {
    throw new Error(`A ECU não respondeu ${groups.length > 0 ? 'o que foi pedido' : 'a tabela pedida'}. Nada foi aplicado.`)
  }

  const extra = { settings, settingsLines, incompleteSettings, source: 'ecu' as const }
  if (failed.length === tables.length) {
    return { name: 'ECU', rpmBreakpoints: [], mapBreakpoints: [], tables: {}, incomplete: failed, rawLines: [], ...extra }
  }
  return { ...parseMapText(lines.join('\n'), 'ECU'), incomplete: failed, ...extra }
}
