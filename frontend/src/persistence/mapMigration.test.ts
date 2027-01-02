import { describe, expect, it } from 'vitest'
import { SETTINGS_VERSION, groupsFromLines, linesFromCsv, mergeSettings } from '@/utils/mapSettings'
import type { MapDBEntry } from './db'
import { migrateMapEntry } from './mapMigration'

const LINES = [
  '#X01;1200;1100;1000;1000;900;850;850;820;253;273;293;313;333;353;373;393',
  '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2',
  '#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0',
]
const G02 = '#G02;20;39;57;75;95;0;0;0;100;100;100;100;100;100;0;0'
const all = groupsFromLines(linesFromCsv([...LINES, G02]))
/** Câmbio como era salvo antes das velocidades. */
const oldOther = { speedDivisor: 1900 }
const origin = { kind: 'file' as const, fileName: 'a.csv', importedAt: 1 }
const read = { kind: 'ecu' as const, readAt: 2 }

/** Um mapa salvo com só os dois grupos antigos, com edição. */
const saved: MapDBEntry = {
  fileMap: { name: 'a.csv', rawLines: LINES, rpmBreakpoints: [], mapBreakpoints: [], cells: null, ignitionCells: null, lambdaCells: null, origins: {} },
  ecuMap: null, axes: null, editableCells: null, editableIgnitionCells: null, editableLambdaCells: null,
  fileSettings: mergeSettings(null, { acceleration: all.acceleration, rpm: all.rpm }, origin),
  ecuSettings: mergeSettings(null, { rpm: all.rpm }, read, linesFromCsv(LINES.slice(0, 2))),
  editSettings: { rpm: { ...all.rpm!, shiftLight: 5900 } },
  savedAt: 3,
}

describe('mapa salvo antes dos grupos novos', () => {
  it('as referências os ganham das linhas que guardam; a edição, não', () => {
    const next = migrateMapEntry(saved) as MapDBEntry
    expect(next.fileSettings!.values.fuel).toEqual(all.fuel)
    expect(next.fileSettings!.origins.sensors).toEqual(origin)
    // Da ECU só há `#X01` e `#X02`: Sensores precisa da `#X05`.
    expect(Object.keys(next.ecuSettings!.values).sort()).toEqual(['fuel', 'rpm', 'start'])
    expect(next.editSettings).toEqual(saved.editSettings)
  })

  it('Câmbio salvo só com o divisor ganha as velocidades do arquivo, e a edição mantém o divisor', () => {
    const entry: MapDBEntry = {
      ...saved, settingsVersion: 3,
      fileMap: { ...saved.fileMap!, rawLines: [...LINES, G02] },
      fileSettings: mergeSettings(null, { other: oldOther }, origin),
      ecuSettings: mergeSettings(null, { other: oldOther }, read, linesFromCsv(LINES.slice(1, 2))),
      editSettings: { other: oldOther },
    }
    const next = migrateMapEntry(entry) as MapDBEntry
    expect(next.fileSettings!.values.other).toEqual(all.other)
    expect(next.fileSettings!.origins.other).toEqual(origin)
    // A ECU não tinha lido a `#G02`: a referência dela perde Câmbio.
    expect(next.ecuSettings!.values.other).toBeUndefined()
    expect(next.editSettings!.other).toEqual({ ...all.other, speedDivisor: 1900 })
    expect(migrateMapEntry(next)).toEqual(next)
  })

  it('mapa só da ECU: Câmbio sai da referência e da edição', () => {
    const entry: MapDBEntry = {
      ...saved, settingsVersion: 3, fileMap: null, fileSettings: null,
      ecuSettings: mergeSettings(null, { other: oldOther, rpm: all.rpm }, read, linesFromCsv(LINES.slice(0, 2))),
      editSettings: { other: oldOther, rpm: all.rpm },
    }
    const next = migrateMapEntry(entry) as MapDBEntry
    expect(Object.keys(next.ecuSettings!.values)).toEqual(['rpm'])
    expect(Object.keys(next.ecuSettings!.origins)).toEqual(['rpm'])
    expect(Object.keys(next.editSettings!)).toEqual(['rpm'])
  })

  it('mapa já salvo com os grupos fica como está', () => {
    const entry = { ...saved, settingsVersion: SETTINGS_VERSION }
    expect(migrateMapEntry(entry)).toBe(entry)
  })
})
