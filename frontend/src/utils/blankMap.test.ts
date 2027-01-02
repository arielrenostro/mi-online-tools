import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { STANDARD_AXES, blankValues } from './blankMap'
import { tableBase } from './editBase'
import { GROUP_IDS, invalidGroups } from './mapSettings'

vi.mock('@/persistence/mapPersistence', () => ({
  saveMap: vi.fn(), updateEditSettings: vi.fn(), updateEditableCells: vi.fn(),
  updateIgnitionCells: vi.fn(), updateLambdaCells: vi.fn(), clearMap: vi.fn(),
}))
vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {} })

const store = () => useMapStore.getState()
const reference = {
  name: 'ECU', rawLines: [], rpmBreakpoints: STANDARD_AXES.rpmBreakpoints, mapBreakpoints: STANDARD_AXES.mapBreakpoints,
  cells: STANDARD_AXES.mapBreakpoints.map(() => Array(16).fill(900)), ignitionCells: null, lambdaCells: null, origins: {},
}

describe('editar sem copiar nada', () => {
  beforeEach(() => {
    useUIStore.setState({ referenceSource: 'ecu' })
    useMapStore.setState({
      fileMap: null, ecuMap: null, axes: null, fileSettings: null, ecuSettings: null,
      editableMap: null, editableIgnitionMap: null, editableLambdaMap: null, editSettings: {},
      history: [], settingsHistory: {},
    })
  })

  it('a primeira célula mudada cria a tabela em branco, com os eixos padrão', () => {
    store().updateCell(0, 0, 850)
    expect(store().axes).toEqual(STANDARD_AXES)
    expect([store().editableMap![0][0], store().editableMap![0][1]]).toEqual([850, 100])
    store().undo()
    expect(store().editableMap![0][0]).toBe(100)
    expect([store().editableIgnitionMap, store().fileMap, store().ecuMap]).toEqual([null, null, null])
  })

  it('com referência, a edição parte dela e a referência não muda', () => {
    useMapStore.setState({ ecuMap: reference })
    store().updateCell(0, 0, 850)
    expect([store().editableMap![0][0], store().editableMap![0][1]]).toEqual([850, 900])
    expect(store().ecuMap!.cells![0][0]).toBe(900)
  })

  it('confirmar o mesmo valor não cria edição', () => {
    store().updateCell(0, 0, 100)
    store().updateSettings('fuelClt', { fuelCltV0: 100 })
    expect([store().editableMap, store().editSettings.fuelClt]).toEqual([null, undefined])
  })

  it('o primeiro campo mudado cria o grupo', () => {
    store().updateSettings('fuelClt', { fuelCltV0: 135 })
    expect(store().editSettings.fuelClt).toEqual({ ...blankValues('fuelClt'), fuelCltV0: 135 })
  })

  it('curvas e pressões em branco são válidas; o que não aceita zero fica marcado', () => {
    const edit = Object.fromEntries(GROUP_IDS.map(g => [g, blankValues(g)]))
    expect(invalidGroups(edit)).toEqual(['acceleration', 'boostControl'])
  })

  it('referência com outros eixos que os da edição não é a partida', () => {
    const other = { ...STANDARD_AXES, rpmBreakpoints: STANDARD_AXES.rpmBreakpoints.map(v => v + 1) }
    expect(tableBase({ fileMap: null, ecuMap: reference, axes: other }, 've', 'ecu').fromReference).toBe(false)
  })
})
