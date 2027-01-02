import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import HeatmapTable from '@/components/HeatmapTable'
import { writeSettings } from '@/live/master/writeSettings'
import { migrateMapEntry } from '@/persistence/mapMigration'
import { parseMapText } from '@/parsers/mapParser'
import { exportMapCsv } from './mapExporter'
import { build2DOptions } from '@/components/MapChart/useMapChartOptions'
import { GEAR_ROWS, TARGET_ROWS, rpmColumns, targetAxes, targetCells, targetPatch } from './boost'
import {
  BOOST_IDS, FIELD, NO_LIMIT, SETTINGS_VERSION, groupsFromLines, linesFromCsv, patchLine, patchValue, shownValue,
  validateGroup, toRaw, toShown,
} from './mapSettings'

const LINES = demoMap.trim().split('\n')
const line = (code: string) => LINES.find(l => l.startsWith(`${code};`))!
const groups = () => groupsFromLines(linesFromCsv(LINES))
const control = (x10: string) => groupsFromLines(linesFromCsv([x10])).boostControl!
const errors = (key: string, raw: number) =>
  validateGroup('boostControl', { ...groups().boostControl!, [key]: raw })[key]?.message

describe('tabela de pressão alvo', () => {
  it('tem a 6ª em cima e a "N + 1ª" embaixo', () => {
    const cells = targetCells(groups().boostTarget!)
    expect(TARGET_ROWS).toEqual(['6ª', '5ª', '4ª', '3ª', '2ª', 'N + 1ª'])
    expect(cells[5]).toEqual(Array(16).fill(150))
    expect([cells[4][0], cells[4][15]]).toEqual([150, 170])
  })

  it('a linha de cima é a #G08 e a de baixo a #G03', () => {
    const values = { ...groups().boostTarget!, ...targetPatch([{ row: 0, col: 0, value: 121 }, { row: 5, col: 1, value: 126 }]) }
    const edit = { boostTarget: values }
    expect(patchLine('#G08', linesFromCsv(LINES)['#G08'], edit)[0]).toBe(121)
    expect(patchLine('#G03', linesFromCsv(LINES)['#G03'], edit)[1]).toBe(126)
  })

  it('o overboost divide a #G02 com as velocidades, sem mexer nelas', () => {
    const x02 = '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
    const other = groupsFromLines(linesFromCsv([...LINES, x02])).other!
    const edit = { other: { ...other, gearSpeed1: 22 }, boostOver: { ...groups().boostOver!, overboost0: 106 } }
    expect(patchLine('#G02', linesFromCsv(LINES)['#G02'], edit))
      .toEqual([22, 39, 57, 75, 95, 0, 0, 0, 106, 100, 100, 100, 100, 100, 0, 0])
  })

  it('mostra os nomes das marchas e o canto no cabeçalho', () => {
    const html = renderToStaticMarkup(createElement(HeatmapTable, {
      cells: targetCells(groups().boostTarget!), rowHeaders: [], rowTitles: TARGET_ROWS,
      cornerTitle: 'Marcha↓ / RPM→', colHeaders: rpmColumns(undefined).labels,
    }))
    expect(html).toContain('Marcha↓ / RPM→')
    expect(html).toContain('N + 1ª')
  })

  it('o gráfico dos mapas chama as linhas de marcha', () => {
    const cells = targetCells(groups().boostTarget!)
    const byRpm = build2DOptions(cells, GEAR_ROWS, [400, 800], 'map_x_rpm', new Set(), 'Boost (kPa)', targetAxes(true))
    expect((byRpm.series as { name: string }[]).map(s => s.name)).toEqual(['6ª', '5ª', '4ª', '3ª', '2ª', 'N + 1ª'])
    const byGear = build2DOptions(cells, GEAR_ROWS, [400, 800], 'rpm_x_map', new Set(), 'Boost (kPa)', targetAxes(true))
    expect((byGear.xAxis as { data: string[] }).data).toEqual(['N + 1ª', '2ª', '3ª', '4ª', '5ª', '6ª'])
  })

  it('sem o eixo do mapa as colunas são numeradas', () => {
    expect(rpmColumns(undefined)).toEqual({ labels: Array.from({ length: 16 }, (_, i) => i + 1), known: false })
    expect(rpmColumns([400, 800]).known).toBe(false)
  })
})

describe('controle da válvula', () => {
  it('lê o mapa de exemplo nas unidades da tela', () => {
    const v = groups().boostControl!
    expect(['maxPressure', 'boostTps', 'gainP', 'gainI', 'maxIAction'].map(k => shownValue(FIELD[k], v)))
      .toEqual([170, 27, 80, 15, 100])
    expect(FIELD.valveFreq.options![v.valveFreq - 1]).toBe('12,5')
  })

  // As linhas que o software oficial enviou.
  it.each([
    ['#X10;2;271;81;56;3265;171;0;0;365;368;373;3;383;0;0;0', '25,0', 17, 111],
    ['#X10;10;271;81;23;64286;171;0;0;365;368;373;3;383;0;0;0', '5,0', 7, 900],
  ])('%s', (x10, hz, gainI, maxI) => {
    const v = control(x10)
    expect([FIELD.valveFreq.options![v.valveFreq - 1], shownValue(FIELD.gainI, v), shownValue(FIELD.maxIAction, v)])
      .toEqual([hz, gainI, maxI])
  })

  it('o TPS em % aceita uma casa decimal, como os valores em ‰ do arquivo', () => {
    expect(toRaw(FIELD.boostTps, 27.5)).toBe(275)
    expect(toShown(FIELD.boostTps, 271)).toBe(27.1)
  })

  it('mudar o Ganho I mantém a Máx. Ação de I', () => {
    const v = groups().boostControl!
    const next = { ...v, ...patchValue(v, 'gainI', 56) }
    expect([next.gainI, next.maxIAction]).toEqual([56, 2941])
    expect(shownValue(FIELD.maxIAction, next)).toBe(100)
  })

  it('passar por Ganho I zero não perde a Máx. Ação de I', () => {
    const v = groups().boostControl!
    const zero = { ...v, ...patchValue(v, 'gainI', 0) }
    const back = { ...zero, ...patchValue(zero, 'gainI', 56) }
    expect([shownValue(FIELD.maxIAction, zero), shownValue(FIELD.maxIAction, back)]).toEqual([100, 100])
  })

  it('marca o Ganho I zero, a frequência desconhecida e os máximos', () => {
    expect(errors('gainI', 0)).toBe('Mínimo 1')
    expect(errors('valveFreq', 0)).toContain('não reconhecido')
    expect(errors('valveFreq', 11)).toContain('não reconhecido')
    expect(errors('gainP', 501)).toBe('Máximo 500')
    expect(errors('boostTps', 1001)).toBe('Máximo 100')
    expect(errors('maxIAction', 50034)).toBe('Máximo 1500')
    expect(validateGroup('boostControl', groups().boostControl!)).toEqual({})
  })
})

describe('pressão por rotação', () => {
  it('a #X09 é a normal, a #X08 a de overboost, e 9999 é o máximo', () => {
    const v = groups().boostRpm!, over = groups().boostOver!
    expect([v.boostNormal0, over.boostOver15]).toEqual([NO_LIMIT, NO_LIMIT])
    const next = { boostRpm: { ...v, boostNormal0: 131 }, boostOver: { ...over, boostOver0: 141 } }
    expect(patchLine('#X09', linesFromCsv(LINES)['#X09'], next)[0]).toBe(131)
    expect(patchLine('#X08', linesFromCsv(LINES)['#X08'], next)[0]).toBe(141)
    expect(validateGroup('boostRpm', { ...v, boostNormal0: 10000 }).boostNormal0?.message).toBe('Máximo 9999')
  })

  it('exporta o valor do ponto e mantém os outros em 9999', () => {
    const map = parseMapText(demoMap, 'demo.csv')
    const out = exportMapCsv(map.rawLines, null, null, null, null, { boostRpm: { ...groups().boostRpm!, boostNormal1: 180 } })
    expect(out).toContain('#X09;9999;180;9999')
    expect(out).toContain(line('#X08'))
  })
})

describe('gravação e mapas salvos', () => {
  it('grava só a linha mudada e mantém as velocidades da ECU', async () => {
    const ram = new Map(LINES.map(l => [l.split(';')[0], l]))
    ram.set('#G02', line('#G02').replace('#G02;20;', '#G02;33;'))
    const writes: string[] = []
    const ask = vi.fn(async (command: string) => {
      const code = command.split(';')[0]
      if (command.includes(';')) { writes.push(command); ram.set(code, command) }
      return ram.get(code) ?? null
    })
    const values = { ...groups().boostTarget!, ...targetPatch([{ row: 3, col: 0, value: 160 }]) }
    const over = { ...groups().boostOver!, overboost0: 106 }
    const result = await writeSettings(ask, { boostTarget: values, boostOver: over }, () => {})
    expect(result.failed).toEqual([])
    expect(writes.map(w => w.slice(0, 4)).sort()).toEqual(['#G02', '#G05'])
    expect(ram.get('#G02')).toContain('#G02;33;')
  })

  it('um mapa salvo na versão 4 ganha os grupos de boost na referência de arquivo', () => {
    const map = parseMapText(demoMap, 'demo.csv')
    const entry = migrateMapEntry({
      fileMap: { ...map, cells: null, ignitionCells: null, lambdaCells: null, origins: {} }, ecuMap: null, axes: null,
      editableCells: null, editableIgnitionCells: null, editableLambdaCells: null,
      fileSettings: null, settingsVersion: 4, savedAt: 1,
    })
    expect(entry.fileSettings && Object.keys(entry.fileSettings.values)).toEqual([...BOOST_IDS, 'pedal'])
    expect(SETTINGS_VERSION).toBe(7)
  })

  it('sem a #G03 o arquivo não oferece a pressão alvo, mas oferece o resto', () => {
    const found = groupsFromLines(linesFromCsv(LINES.filter(l => !l.startsWith('#G03;'))))
    expect([found.boostTarget, !!found.boostRpm, !!found.boostOver, !!found.boostControl]).toEqual([undefined, true, true, true])
  })
})
