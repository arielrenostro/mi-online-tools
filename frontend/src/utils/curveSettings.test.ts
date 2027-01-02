import { describe, expect, it } from 'vitest'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import {
  CURVE_IDS, FIELD, GROUP_IDS, curveValueKey, curveXKey, groupList, groupsFromLines, linesFromCsv,
  patchLine, toShown, validateGroup,
} from './mapSettings'
import type { CurveId, SettingsValues } from '@/types/map'

const groups = groupsFromLines(linesFromCsv(demoMap.split('\n')))
const values = (id: CurveId) => groups[id]!
const shown = (id: CurveId, key: (id: CurveId, i: number) => string) =>
  Array.from({ length: 8 }, (_, i) => toShown(FIELD[key(id, i)], values(id)[key(id, i)]))
const issues = (id: CurveId, patch: SettingsValues) => validateGroup(id, { ...values(id), ...patch })

describe('curvas de compensação', () => {
  it('lê as sete curvas do mapa de exemplo', () => {
    expect(shown('fuelClt', curveValueKey)).toEqual([135, 127, 120, 113, 104, 100, 100, 100])
    expect(shown('fuelClt', curveXKey)).toEqual([-20, 0, 20, 40, 60, 80, 100, 120])
    expect(shown('deadTime', curveXKey)).toEqual([9, 10, 11, 12, 13, 14, 15, 16])
    for (const id of CURVE_IDS) expect(validateGroup(id, values(id))).toEqual({})
  })

  it('oferece só a curva cuja linha existe', () => {
    const only = groupsFromLines(linesFromCsv(['#F30;135;127;120;113;104;100;100;100;253;273;293;313;333;353;373;393']))
    expect(Object.keys(only)).toEqual(['fuelClt'])
  })

  it('aceita avanço negativo e recusa os outros negativos', () => {
    expect(issues('ignClt', { [curveValueKey('ignClt', 0)]: -3 })).toEqual({})
    expect(issues('fuelClt', { [curveValueKey('fuelClt', 0)]: -3 })[curveValueKey('fuelClt', 0)].level).toBe('error')
  })

  it('marca eixo fora de ordem e tensão quebrada', () => {
    expect(issues('fuelClt', { [curveXKey('fuelClt', 2)]: 273 })[curveXKey('fuelClt', 2)].message).toBe('A temperatura precisa crescer')
    expect(issues('dwell', { [curveXKey('dwell', 0)]: 95 })[curveXKey('dwell', 0)].message).toBe('Use volts inteiros')
  })

  it('escreve só a linha da curva', () => {
    const lines = linesFromCsv(demoMap.split('\n'))
    const edit = { fuelClt: { ...values('fuelClt'), [curveValueKey('fuelClt', 0)]: 138 } }
    const changed = Object.keys(lines).filter(code => patchLine(code, lines[code], edit).join() !== lines[code].join())
    expect(changed).toEqual(['#F30'])
  })

  it('junta uma família completa num nome só', () => {
    expect(groupList(GROUP_IDS)).toContain('Compensações de combustível')
    expect(groupList(['deadTime'])).toEqual(['Tempo morto'])
  })
})
