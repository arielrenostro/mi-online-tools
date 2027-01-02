import { GROUP_IDS } from '@/utils/mapSettings'
import { describe, expect, it } from 'vitest'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { parseMapText } from '@/parsers/mapParser'
import { exportMapCsv, unexportedGroups } from './mapExporter'
import {
  FIELD, groupsFromLines, invalidGroups, linesFromCsv, patchLine, toRaw, toShown, validateGroup,
} from './mapSettings'

const X02 = '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
const X05 = '#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0'
const X01 = '#X01;1200;1100;1000;1000;900;850;850;820;253;273;293;313;333;353;373;393'
const G02 = '#G02;20;39;57;75;95;0;0;0;100;100;100;100;100;100;0;0'
const LINES = [X01, X02, X05, G02]
const groups = () => groupsFromLines(linesFromCsv(LINES))
const shown = (key: string, raw: number) => toShown(FIELD[key], raw)

describe('ajustes do mapa', () => {
  it('lê os campos do mapa de exemplo nas unidades da tela', () => {
    const { acceleration: a, rpm } = groups()
    expect([a!.dtpsConst, a!.dtpsTrigger, a!.rpmStart, a!.rpmEnd]).toEqual([140, 4, 1500, 5000])
    expect([shown('tpsStart', a!.tpsStart), shown('tpsEnd', a!.tpsEnd), shown('dtpsMax', a!.dtpsMax), shown('dtpsKick', a!.dtpsKick)])
      .toEqual([5, 40, 2000, 10])
    expect([a!.kickPulses, a!.cyclePulses, rpm!.shiftLight, rpm!.maxRpm, rpm!.maxRpmHyst]).toEqual([2, 2, 6100, 6300, 5])
    expect([shown('idleClt0', rpm!.idleClt0), rpm!.idleRpm7, shown('idleClt7', rpm!.idleClt7)]).toEqual([-20, 820, 120])
  })

  it('as velocidades por marcha são as posições 1 a 6 da #G02', () => {
    const { other } = groups()
    expect([1, 2, 3, 4, 5, 6].map(gear => other![`gearSpeed${gear}`])).toEqual([20, 39, 57, 75, 95, 0])
    // Sem a `#G02`, Câmbio inteiro não existe; Partida continua.
    const without = groupsFromLines(linesFromCsv([X02]))
    expect([without.other, without.start !== undefined]).toEqual([undefined, true])
    const block = linesFromCsv([G02])['#G02']
    const next = patchLine('#G02', block, { other: { ...other!, gearSpeed1: 22 } })
    expect(next).toEqual(block.map((v, i) => (i === 0 ? 22 : v)))
  })

  it('o máximo anda de 20 em 20 us', () => {
    expect(shown('dtpsMax', toRaw(FIELD.dtpsMax, 2030))).toBe(2020)
    expect(shown('tpsEnd', toRaw(FIELD.tpsEnd, 40.5))).toBe(40.5)
  })

  it('um grupo só existe com as linhas inteiras', () => {
    const found = groupsFromLines(linesFromCsv([X01, X02, X05.slice(0, -2), G02]))
    expect(Object.keys(found)).toEqual(['fuel', 'start', 'rpm', 'other'])
  })

  it('marca TPS acima de 100, rampa invertida e temperaturas fora de ordem', () => {
    const { acceleration, rpm } = groups()
    const a = validateGroup('acceleration', { ...acceleration!, tpsEnd: 1200, rpmStart: 5000, rpmEnd: 1500 })
    expect(Object.keys(a).sort()).toEqual(['rpmEnd', 'rpmStart', 'tpsEnd'])
    const r = validateGroup('rpm', { ...rpm!, idleClt2: rpm!.idleClt1, shiftLight: 6500 })
    expect(r.idleClt2.level).toBe('error')
    expect(r.shiftLight.level).toBe('warning')
    expect(invalidGroups({ rpm: { ...rpm!, shiftLight: 6500 } })).toEqual([])
  })

  it('troca só as posições do grupo em edição', () => {
    const block = linesFromCsv([X02])['#X02']
    const next = patchLine('#X02', block, { rpm: { ...groups().rpm!, shiftLight: 5900 } })
    expect(next).toEqual(block.map((v, i) => (i === 6 ? 5900 : v)))
  })
})

describe('combustível, partida, sensores e outros', () => {
  it('lê o mapa de exemplo nas unidades da tela', () => {
    const { fuel: f, start, sensors: s, other } = groups()
    expect([shown('basePulse', f!.basePulse), f!.injectionAngle, f!.pumpTimer, f!.cutOffIn, f!.cutOffOut])
      .toEqual([9400, 6, 0, 2000, 1750])
    expect([shown('startPulse', start!.startPulse), start!.startDwell]).toEqual([6700, 8000])
    expect([s!.ignitionOffset, s!.signalEdge, s!.cylinderValue, other!.speedDivisor]).toEqual([117, 0, 0, 1960])
  })

  it('cada campo tem o seu passo', () => {
    const steps = ['basePulse', 'dtpsMax', 'startDwell', 'cutOffIn', 'maxRpmHyst', 'dtpsKick'].map(k => FIELD[k].step)
    expect(steps).toEqual([10, 20, 100, 50, 1, 1])
  })

  it('o pulso é cortado no múltiplo de 10 us', () => {
    expect(shown('basePulse', toRaw(FIELD.basePulse, 9405))).toBe(9400)
    expect(shown('startPulse', toRaw(FIELD.startPulse, 6707))).toBe(6700)
  })

  it('escolha fora das duas opções é erro', () => {
    expect(validateGroup('sensors', { ...groups().sensors!, cylinderValue: 2 })).toEqual({})
    expect(validateGroup('sensors', { ...groups().sensors!, signalEdge: 2 }).signalEdge.level).toBe('error')
    const sensors = { ...groups().sensors!, cylinderValue: 3 }
    expect(validateGroup('sensors', sensors).cylinderValue.level).toBe('error')
    expect(invalidGroups({ sensors })).toEqual(['sensors'])
  })

  it('cada grupo troca só as próprias posições', () => {
    const lines = linesFromCsv(LINES)
    const edit = { sensors: { ...groups().sensors!, signalEdge: 1, cylinderValue: 1 } }
    expect(patchLine('#X02', lines['#X02'], edit)).toEqual(lines['#X02'].map((v, i) => (i === 11 ? 1 : v)))
    expect(patchLine('#X05', lines['#X05'], edit)).toEqual(lines['#X05'].map((v, i) => (i === 15 ? 1 : v)))
  })
})

describe('ajustes no CSV', () => {
  // O mapa do simulador não tem `#X02`: ele vive no próprio simulador, junto com a fase.
  const text = `${demoMap.trim()}\n${X02}`
  const base = text.split('\n')
  const parsed = parseMapText(text, 'demo.csv')

  it('o parser entrega os grupos', () => {
    expect(Object.keys(parsed.settings!)).toEqual(GROUP_IDS)
  })

  it('exporta mudando só o campo editado', () => {
    const rpm = { ...parsed.settings!.rpm!, idleRpm0: 1300 }
    const out = exportMapCsv(base, null, null, null, null, { rpm }).split('\n')
    const changed = out.filter((line, i) => line !== base[i])
    expect(changed).toEqual([X01.replace(';1200;', ';1300;')])
  })

  it('sem a linha na base, usa a lida da ECU; sem as duas, fica de fora', () => {
    const edit = { acceleration: groups().acceleration! }
    const ecuLines = linesFromCsv([X02, X05])
    expect(exportMapCsv(['#I20;1'], null, null, null, null, edit, ecuLines)).toContain(X05)
    const out = exportMapCsv(['#I20;1'], null, null, null, null, edit)
    expect(out).toBe('#I20;1')
    expect(unexportedGroups(['#I20;1'], edit, {})).toEqual(['acceleration'])
  })
})
