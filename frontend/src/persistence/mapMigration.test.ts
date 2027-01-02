import { describe, expect, it } from 'vitest'
import { SETTINGS_VERSION, groupsFromLines, linesFromCsv, mergeSettings } from '@/utils/mapSettings'
import type { MapDBEntry } from './db'
import { migrateMapEntry } from './mapMigration'

const LINES = [
  '#X01;1200;1100;1000;1000;900;850;850;820;253;273;293;313;333;353;373;393',
  '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2',
  '#X05;281;3266;20;300;281;3265;20;250;140;4;1500;5000;50;400;100;0',
]
const all = groupsFromLines(linesFromCsv(LINES))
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
    expect(Object.keys(next.ecuSettings!.values).sort()).toEqual(['fuel', 'other', 'rpm', 'start'])
    expect(next.editSettings).toEqual(saved.editSettings)
  })

  it('mapa já salvo com os grupos fica como está', () => {
    const entry = { ...saved, settingsVersion: SETTINGS_VERSION }
    expect(migrateMapEntry(entry)).toBe(entry)
  })
})
