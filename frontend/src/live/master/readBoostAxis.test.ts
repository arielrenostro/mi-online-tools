import { describe, expect, it } from 'vitest'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { pressureDomain } from '@/utils/mapSettings'
import { readMap, readTotal } from './readMap'

const LINES = new Map(demoMap.trim().split('\n').map(l => [l.split(';')[0], l]))

function ecu(silent: string[] = []) {
  const asked: string[] = []
  const ask = async (code: string) => { asked.push(code); return silent.includes(code) ? null : LINES.get(code) ?? null }
  return { ask, asked }
}

describe('eixo de RPM na leitura do boost', () => {
  it('vem junto, sem mexer nas tabelas', async () => {
    const fake = ecu()
    const file = await readMap(fake.ask, [], () => {}, ['boostRpm'])
    expect(fake.asked).toEqual(['#X09', '#I20'])
    expect(file.settingsLines!['#I20'].slice(0, 3)).toEqual([400, 800, 1200])
    expect(file.tables).toEqual({})
    expect(readTotal([], ['boostRpm'])).toBe(2)
  })

  it('sem resposta do eixo, o grupo entra assim mesmo', async () => {
    const file = await readMap(ecu(['#I20']).ask, [], () => {}, ['boostRpm'])
    expect(file.incompleteSettings).toEqual([])
  })

  it('o controle da válvula não pede eixo', async () => {
    const fake = ecu()
    await readMap(fake.ask, [], () => {}, ['boostControl'])
    expect(fake.asked).toEqual(['#X10'])
  })
})

describe('escala do gráfico de pressão', () => {
  it('ignora o 9999', () => {
    expect(pressureDomain([9999, 9999])).toEqual([0, 250])
    expect(pressureDomain([170, 9999, 300])).toEqual([0, 360])
  })
})
