import { describe, expect, it } from 'vitest'
import { saveMemory, writeMap, type WriteRequest } from './writeMap'

const axes = {
  rpmBreakpoints: Array.from({ length: 16 }, (_, i) => 500 + i * 100),
  mapBreakpoints: Array.from({ length: 16 }, (_, i) => 250 - i * 10), // maior primeiro
}
const grid = Array.from({ length: 16 }, (_, row) => Array.from({ length: 16 }, () => 1000 + row))
const request: WriteRequest = { axes, tables: { ve: grid } }

/** Uma ECU que ecoa tudo, menos os comandos dados. */
function ecu(silent: string[] = []) {
  const sent: string[] = []
  const ask = async (command: string) => {
    sent.push(command)
    return silent.includes(command.split(';')[0]) ? null : command
  }
  return { sent, ask }
}

describe('writeMap', () => {
  it('envia eixos e depois as 16 linhas, com a 01 no menor MAP', async () => {
    const { sent, ask } = ecu()
    const result = await writeMap(ask, request, () => {})
    expect(sent).toHaveLength(18)
    expect(sent[1].split(';').slice(1, 3)).toEqual(['100', '110'])
    expect(sent[2].split(';').slice(0, 2)).toEqual(['#F01', '1015'])
    expect(sent[17].split(';').slice(0, 2)).toEqual(['#F16', '1000'])
    expect(result.axes).toBe(true)
    expect(result.rows.ve!.size).toBe(16)
    expect(result.failed).toEqual([])
  })

  it('uma linha sem eco não interrompe as outras', async () => {
    const { sent, ask } = ecu(['#F03'])
    const result = await writeMap(ask, request, () => {})
    expect(sent).toHaveLength(18)
    expect(result.failed).toEqual(['#F03'])
    expect(result.rows.ve!.has(13)).toBe(false)
    expect(result.rows.ve!.size).toBe(15)
  })

  it('eixo sem eco: nenhuma linha de tabela é enviada', async () => {
    const { sent, ask } = ecu(['#I21'])
    const result = await writeMap(ask, request, () => {})
    expect(sent).toHaveLength(2)
    expect(result.axes).toBe(false)
  })

  it('eco com outros valores não conta', async () => {
    const result = await writeMap(async command => `${command.split(';')[0]};1;2`, request, () => {})
    expect(result.failed).toEqual(['#I20', '#I21'])
  })

  it('salvar na memória depende do eco', async () => {
    expect(await saveMemory(ecu().ask)).toBe(true)
    expect(await saveMemory(ecu(['#D04']).ask)).toBe(false)
  })
})
