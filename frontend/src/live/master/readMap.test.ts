import { describe, expect, it } from 'vitest'
import { readMap } from './readMap'

const row = (code: string, v: number) => `${code};${Array.from({ length: 16 }, (_, i) => v + i).join(';')}`
const answers = (silent: string[] = []) => async (code: string) => (silent.includes(code) ? null : row(code, 100))

describe('leitura do mapa', () => {
  it('lê 18 linhas para uma tabela', async () => {
    let last = [0, 0]
    const file = await readMap(answers(), ['ve'], (d, t) => { last = [d, t] })
    expect([last, Object.keys(file.tables), file.incomplete, file.source]).toEqual([[18, 18], ['ve'], [], 'ecu'])
  })

  it('tabela com linha sem resposta não entra, as outras entram', async () => {
    const file = await readMap(answers(['#F03']), ['ve', 'ignition'], () => {})
    expect([Object.keys(file.tables), file.incomplete]).toEqual([['ignition'], ['ve']])
  })

  it('sem eixo ou sem tabela nenhuma, nada é aplicado', async () => {
    await expect(readMap(answers(['#I21']), ['ve'], () => {})).rejects.toThrow('eixos')
    await expect(readMap(answers(['#F01']), ['ve'], () => {})).rejects.toThrow('tabela')
  })
})
