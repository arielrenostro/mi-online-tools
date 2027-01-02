import { describe, expect, it } from 'vitest'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { readMap } from '@/live/master/readMap'
import { writeSettings } from '@/live/master/writeSettings'
import { migrateMapEntry } from '@/persistence/mapMigration'
import type { MapDBEntry } from '@/persistence/db'
import { blankValues } from './blankMap'
import { importDialogView } from './mapImport'
import {
  FIELD, groupsFromLines, invalidGroups, linesFromCsv, patchLine, pedalKey, toShown, validateGroup,
} from './mapSettings'
import { undoTargetForPath } from './undoTarget'
import { MAPA_TABS, resolveTab, tabFromPath } from './lastTab'

const T03 = '#T03;0;4;7;10;25;50;73;100;0;7;20;40;69;80;90;100'
const values = () => groupsFromLines(linesFromCsv([T03])).pedal!
const curve = (v: Record<string, number>, mode: number) =>
  Array.from({ length: 8 }, (_, i) => toShown(FIELD[pedalKey(mode, i)], v[pedalKey(mode, i)]))

describe('resposta do pedal', () => {
  it('as posições 1 a 8 são o Modo 1 e 9 a 16 o Modo 2', () => {
    expect(curve(values(), 0)).toEqual([0, 4, 7, 10, 25, 50, 73, 100])
    expect(curve(values(), 1)).toEqual([0, 7, 20, 40, 69, 80, 90, 100])
    expect(groupsFromLines(linesFromCsv([])).pedal).toBeUndefined()
  })

  it('a edição troca só a posição mudada', () => {
    const edit = { pedal: { ...values(), [pedalKey(1, 3)]: 43 } }
    const block = linesFromCsv([T03])['#T03']
    expect(patchLine('#T03', block, edit)).toEqual(block.map((v, i) => (i === 11 ? 43 : v)))
  })

  it('em branco é linear nos dois modos', () => {
    const linear = [0, 14, 28, 42, 57, 71, 85, 100]
    expect(curve(blankValues('pedal'), 0)).toEqual(linear)
    expect(curve(blankValues('pedal'), 1)).toEqual(linear)
  })

  it('acima de 100 ou negativo impede; curva que desce só avisa', () => {
    const high = { ...values(), [pedalKey(0, 2)]: 120 }
    expect(validateGroup('pedal', high)[pedalKey(0, 2)].level).toBe('error')
    expect(invalidGroups({ pedal: high })).toEqual(['pedal'])
    expect(validateGroup('pedal', { ...values(), [pedalKey(0, 0)]: -1 })[pedalKey(0, 0)].level).toBe('error')

    const down = { ...values(), [pedalKey(1, 2)]: 5 }
    expect(validateGroup('pedal', down)[pedalKey(1, 2)].level).toBe('warning')
    expect(invalidGroups({ pedal: down })).toEqual([])
    // O começo do Modo 2 não é comparado com o fim do Modo 1.
    expect(validateGroup('pedal', values())).toEqual({})
  })

  it('aparece na importação', () => {
    const file = { name: 'a.csv', rpmBreakpoints: [], mapBreakpoints: [], tables: {}, incomplete: [], rawLines: [T03], settings: { pedal: values() } }
    const option = importDialogView(null, file, ['pedal']).options.find(o => o.id === 'pedal')
    expect(option).toMatchObject({ label: 'Resposta do pedal', available: true, selected: true })
  })

  it('o desfazer da aba é o do grupo', () => {
    expect(undoTargetForPath('/mapa/acelerador')).toBe('pedal')
    expect(tabFromPath('mapa', '/mapa/acelerador', MAPA_TABS)).toBe('acelerador')
    expect(resolveTab('acelerador', MAPA_TABS, 've')).toBe('acelerador')
  })

  it('o mapa salvo antes ganha o grupo das linhas do arquivo', () => {
    const entry: MapDBEntry = {
      fileMap: { name: 'a.csv', rawLines: [T03], rpmBreakpoints: [], mapBreakpoints: [], cells: null, ignitionCells: null, lambdaCells: null, origins: {} },
      ecuMap: null, axes: null, editableCells: null, editableIgnitionCells: null, editableLambdaCells: null,
      fileSettings: null, ecuSettings: null, editSettings: {}, savedAt: 1, settingsVersion: 6,
    }
    expect((migrateMapEntry(entry) as MapDBEntry).fileSettings!.values.pedal).toEqual(values())
  })

  it('lê e grava só a #T03', async () => {
    let ram = T03
    const sent: string[] = []
    const ask = async (command: string) => {
      sent.push(command)
      if (command.includes(';')) ram = command
      return ram
    }
    const read = await readMap(ask, [], () => {}, ['pedal'])
    expect(read.settings!.pedal).toEqual(values())
    expect(sent).toEqual(['#T03'])

    const result = await writeSettings(ask, { pedal: { ...values(), [pedalKey(0, 3)]: 11 } }, () => {})
    expect(result.failed).toEqual([])
    expect(ram).toBe(T03.replace(';10;', ';11;'))
  })

  it('o mapa do simulador tem a linha', () => {
    expect(groupsFromLines(linesFromCsv(demoMap.split('\n'))).pedal).toEqual(values())
  })
})
