/**
 * Grava ajustes que dividem a linha com outros parâmetros da ECU: lê cada linha duas vezes (não há
 * checksum), troca só as posições em edição, grava, espera o eco e relê. Nunca grava na flash.
 */
import { GROUP_IDS, formatLine, parseSettingsLine, patchLine, type EditSettings, type Lines } from '@/utils/mapSettings'
import type { Ask } from './exchange'
import { settingsCodes, type Progress } from './readMap'

export interface PlannedLine { code: string; block: number[]; next: number[] }

export interface SettingsWriteResult {
  /** Linhas confirmadas, como ficaram na ECU. */
  lines: Lines
  failed: string[]
}

const groupsOf = (edit: EditSettings) => GROUP_IDS.filter(g => edit[g])
export const settingsSteps = (edit: EditSettings) => settingsCodes(groupsOf(edit)).length * 2

async function readBlock(ask: Ask, code: string): Promise<number[]> {
  const block = parseSettingsLine(await ask(code), code)
  if (!block) throw new Error(`A ECU não respondeu ${code} por inteiro. Nada foi gravado.`)
  return block
}

/** Lê tudo o que vai mudar antes de qualquer escrita; lança sem ter gravado nada. */
export async function prepareSettings(ask: Ask, edit: EditSettings, onStep: () => void): Promise<PlannedLine[]> {
  const plan: PlannedLine[] = []
  for (const code of settingsCodes(groupsOf(edit))) {
    const block = await readBlock(ask, code)
    const again = await readBlock(ask, code)
    if (block.join() !== again.join()) throw new Error(`As leituras de ${code} vieram diferentes. Nada foi gravado.`)
    onStep()
    plan.push({ code, block, next: patchLine(code, block, edit) })
  }
  return plan
}

export async function commitSettings(ask: Ask, plan: PlannedLine[], onStep: () => void): Promise<SettingsWriteResult> {
  const result: SettingsWriteResult = { lines: {}, failed: [] }
  for (const { code, block, next } of plan) {
    const sent = formatLine(code, next)
    const matches = (line: string | null) => parseSettingsLine(line, code)?.join() === next.join()
    // O eco só mostra que a escrita chegou; a confirmação é a releitura.
    const ok = next.join() === block.join() || (matches(await ask(sent)) && matches(await ask(code)))
    onStep()
    if (ok) result.lines[code] = next
    else result.failed.push(code)
  }
  return result
}

export async function writeSettings(ask: Ask, edit: EditSettings, onProgress: Progress): Promise<SettingsWriteResult> {
  let done = 0
  const step = () => onProgress(++done, settingsSteps(edit))
  return commitSettings(ask, await prepareSettings(ask, edit, step), step)
}
