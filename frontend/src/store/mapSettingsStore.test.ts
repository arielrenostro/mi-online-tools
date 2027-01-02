import { BOOST_IDS, CURVE_IDS } from '@/utils/mapSettings'
import { GROUP_IDS } from '@/utils/mapSettings'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import demoMap from '@/live/simulator/demoMap.csv?raw'
import { parseMapText } from '@/parsers/mapParser'
import { migrateMapEntry } from '@/persistence/mapMigration'
import { useMapStore } from './mapStore'

vi.mock('@/persistence/mapPersistence', () => ({
  saveMap: vi.fn(), clearMap: vi.fn(), updateEditableCells: vi.fn(), updateIgnitionCells: vi.fn(),
  updateLambdaCells: vi.fn(), updateEditSettings: vi.fn(),
}))

const X02 = '#X02;940;670;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
const file = () => parseMapText(`${demoMap.trim()}\n${X02}`, 'demo.csv')
const importAll = () => useMapStore.getState().importTables(file(), ['axes', 've', 'acceleration', 'rpm'])
const edited = () => useMapStore.getState().editSettings.rpm!.shiftLight

describe('ajustes no store', () => {
  beforeEach(async () => { await useMapStore.getState().clear() })

  it('a primeira importação preenche a referência e a edição', async () => {
    await importAll()
    const s = useMapStore.getState()
    expect(s.fileSettings!.values.rpm!.shiftLight).toBe(6100)
    expect(edited()).toBe(6100)
  })

  it('edita, desfaz e refaz; importar de novo não mexe na edição', async () => {
    await importAll()
    useMapStore.getState().updateSettings('rpm', { shiftLight: 5900 })
    useMapStore.getState().undoSettings('rpm')
    expect(edited()).toBe(6100)
    useMapStore.getState().redoSettings('rpm')
    await importAll()
    expect(edited()).toBe(5900)
  })

  it('copiar a referência volta o valor, com um passo de desfazer', async () => {
    await importAll()
    useMapStore.getState().updateSettings('rpm', { shiftLight: 5900 })
    await useMapStore.getState().copyToEdit('file', [], ['rpm'])
    expect(edited()).toBe(6100)
    useMapStore.getState().undoSettings('rpm')
    expect(edited()).toBe(5900)
  })

  it('uma leitura só de ajustes fica na referência ECU', async () => {
    const values = file().settings!
    await useMapStore.getState().applyReading({
      name: 'ECU', rpmBreakpoints: [], mapBreakpoints: [], tables: {}, incomplete: [], rawLines: [],
      settings: { rpm: values.rpm }, source: 'ecu',
    })
    const s = useMapStore.getState()
    expect(s.ecuMap).toBeNull()
    expect(s.ecuSettings!.values.rpm).toEqual(values.rpm)
    expect(s.editSettings.rpm).toBeUndefined()
  })

  it('um mapa salvo antes dos ajustes os ganha só na referência de arquivo', async () => {
    await importAll()
    const { fileMap, ecuMap, axes, editableMap } = useMapStore.getState()
    const entry = migrateMapEntry({
      fileMap, ecuMap, axes, editableCells: editableMap,
      editableIgnitionCells: null, editableLambdaCells: null, savedAt: 1,
    })
    expect(Object.keys(entry.fileSettings!.values)).toEqual(GROUP_IDS)
    expect(entry.editSettings).toBeUndefined()
  })

  it('um mapa salvo antes das curvas as ganha sem trazer de volta o que ficou de fora', async () => {
    await useMapStore.getState().importTables(file(), ['axes', 've', 'rpm'])
    const { fileMap, ecuMap, axes, editableMap, fileSettings } = useMapStore.getState()
    const entry = migrateMapEntry({
      fileMap, ecuMap, axes, editableCells: editableMap,
      editableIgnitionCells: null, editableLambdaCells: null, fileSettings, settingsVersion: 2, savedAt: 1,
    })
    expect(Object.keys(entry.fileSettings!.values)).toEqual(['rpm', ...CURVE_IDS, ...BOOST_IDS])
    expect(entry.editSettings).toBeUndefined()
  })
})
