import { describe, it, expect, beforeEach, vi } from 'vitest'

vi.mock('@/persistence/mapPersistence', () => ({
  saveMap:             vi.fn(async () => {}),
  updateEditableCells: vi.fn(async () => {}),
  updateIgnitionCells: vi.fn(async () => {}),
  updateLambdaCells:   vi.fn(async () => {}),
  loadMap:             vi.fn(async () => undefined),
  clearMap:            vi.fn(async () => {}),
}))

vi.mock('@/parsers/mapParser', () => ({
  parseMapClient: vi.fn(),
}))

import { useMapStore } from './mapStore'
import { useCorrectionStore } from './correctionStore'
import { useFilterStore } from './filterStore'
import { useLogStore } from './logStore'
import * as mapPersistence from '@/persistence/mapPersistence'
import { parseMapClient } from '@/parsers/mapParser'
import { computeApplyChanges, computeFactorGrid } from '@/utils/correctionDisplay'
import type { MapModel, ParsedMapFile, TableId } from '@/types/map'

type FullMap = MapModel & { cells: number[][]; ignitionCells: number[][]; lambdaCells: number[][] }

function makeMap(): FullMap {
  return {
    name:           'test.csv',
    rawLines:       [],
    rpmBreakpoints: [1000, 2000, 3000],
    mapBreakpoints: [40, 20],
    cells:          [[100, 150, 200], [300, 350, 400]],
    ignitionCells:  [[10, 15, 20], [30, 35, 40]],
    lambdaCells:    [[900, 950, 1000], [1000, 1050, 1100]],
    origins:        {},
  }
}

function resetStore(map: FullMap) {
  const copy = (m: number[][]) => m.map(r => [...r])
  useMapStore.getState().hydrate({
    fileMap: map, ecuMap: null,
    axes: { rpmBreakpoints: map.rpmBreakpoints, mapBreakpoints: map.mapBreakpoints },
    editableCells: copy(map.cells), editableIgnitionCells: copy(map.ignitionCells), editableLambdaCells: copy(map.lambdaCells),
  })
}

/** O que o parser devolve para um arquivo com as tabelas pedidas. */
function parsedFile(name: string, ids: TableId[] = ['ve', 'ignition', 'lambda'], rpm = [1000, 2000, 3000]): ParsedMapFile {
  const grid = (v: number) => [40, 20].map(() => rpm.map(() => v))
  const values = { ve: 700, ignition: 33, lambda: 880 }
  return {
    name, rawLines: [name], rpmBreakpoints: rpm, mapBreakpoints: [40, 20], incomplete: [],
    tables: Object.fromEntries(ids.map(id => [id, grid(values[id])])),
  }
}

beforeEach(() => {
  resetStore(makeMap())
})

describe('updateCell (VE)', () => {
  it('updates the target cell', () => {
    useMapStore.getState().updateCell(0, 1, 500)
    expect(useMapStore.getState().editableMap![0][1]).toBe(500)
  })

  it('clamps to the VE valid range [100, 9999]', () => {
    useMapStore.getState().updateCell(0, 0, 50)
    expect(useMapStore.getState().editableMap![0][0]).toBe(100)

    useMapStore.getState().updateCell(0, 0, 20000)
    expect(useMapStore.getState().editableMap![0][0]).toBe(9999)
  })

  it('rounds fractional values to the nearest integer', () => {
    useMapStore.getState().updateCell(0, 0, 123.6)
    expect(useMapStore.getState().editableMap![0][0]).toBe(124)
  })

  it('records exactly one undo entry and clears the redo stack', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    expect(useMapStore.getState().history.length).toBe(1)
    expect(useMapStore.getState().future.length).toBe(0)
  })

  it('clears the redo stack once a new edit is made after an undo', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.getState().undo()
    expect(useMapStore.getState().future.length).toBe(1)

    useMapStore.getState().updateCell(0, 0, 555)
    expect(useMapStore.getState().future.length).toBe(0)
  })
})

describe('bulkUpdateCells (VE)', () => {
  it('applies every change, clamping each cell independently', () => {
    useMapStore.getState().bulkUpdateCells([
      { row: 0, col: 0, value: 50 },
      { row: 0, col: 1, value: 20000 },
      { row: 1, col: 2, value: 500 },
    ])
    const map = useMapStore.getState().editableMap!
    expect(map[0][0]).toBe(100)
    expect(map[0][1]).toBe(9999)
    expect(map[1][2]).toBe(500)
  })

  it('records the whole batch as a single undo entry', () => {
    useMapStore.getState().bulkUpdateCells([
      { row: 0, col: 0, value: 500 },
      { row: 0, col: 1, value: 600 },
    ])
    expect(useMapStore.getState().history.length).toBe(1)
  })
})

describe('applying a correction run to the map', () => {
  // Run cells hold ratios against the loaded map (already factors): 2 = +100%, 1.5 = +50%.
  const run = {
    cells: [
      [{ n: 50, mean: 2, median: 2, mode: 2 }, { n: 0, mean: null, median: null, mode: null }, { n: 50, mean: 1.5, median: 1.5, mode: 1.5 }],
      [{ n: 0, mean: null, median: null, mode: null }, { n: 0, mean: null, median: null, mode: null }, { n: 0, mean: null, median: null, mode: null }],
    ],
  }

  it('multiplies the cells with data by the selected factor, in one undo step, leaving the others alone', () => {
    const grid = computeFactorGrid(run.cells, 'mean', 'direct')
    useMapStore.getState().bulkUpdateCells(computeApplyChanges(grid, useMapStore.getState().editableMap!))
    const map = useMapStore.getState().editableMap!
    expect(map[0][0]).toBe(200) // 100 raw × 2 = 200
    expect(map[0][2]).toBe(300) // 200 raw × 1.5 = 300
    expect(map[0][1]).toBe(150) // no data → unchanged
    expect(map[1]).toEqual([300, 350, 400])
    expect(useMapStore.getState().history.length).toBe(1)
    useMapStore.getState().undo()
    expect(useMapStore.getState().editableMap![0][0]).toBe(100)
  })

  it('a run with no data produces no changes', () => {
    const empty = { cells: run.cells.map(r => r.map(() => ({ n: 0, mean: null, median: null, mode: null }))) }
    const grid = computeFactorGrid(empty.cells, 'mean', 'direct')
    expect(computeApplyChanges(grid, useMapStore.getState().editableMap!)).toEqual([])
  })
})

describe('undo/redo (VE)', () => {
  it('undo reverts the most recent change', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.getState().undo()
    expect(useMapStore.getState().editableMap![0][0]).toBe(100)
  })

  it('redo re-applies an undone change', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.getState().undo()
    useMapStore.getState().redo()
    expect(useMapStore.getState().editableMap![0][0]).toBe(999)
  })

  it('undo is a no-op when there is no history', () => {
    useMapStore.getState().undo()
    expect(useMapStore.getState().editableMap).toEqual(makeMap().cells)
  })

  it('redo is a no-op when there is nothing to redo', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.getState().redo()
    expect(useMapStore.getState().editableMap![0][0]).toBe(999)
  })

  it('caps history at the 50 most recent actions', () => {
    for (let i = 0; i < 60; i++) {
      useMapStore.getState().updateCell(0, 0, 100 + i)
    }
    expect(useMapStore.getState().history.length).toBe(50)
  })
})

describe('Ignition/Lambda parity', () => {
  it('updateIgnitionCell clamps to [0, 100]', () => {
    useMapStore.getState().updateIgnitionCell(0, 0, -5)
    expect(useMapStore.getState().editableIgnitionMap![0][0]).toBe(0)

    useMapStore.getState().updateIgnitionCell(0, 0, 500)
    expect(useMapStore.getState().editableIgnitionMap![0][0]).toBe(100)
  })

  it('updateLambdaCell clamps to [0, 2000]', () => {
    useMapStore.getState().updateLambdaCell(0, 0, -5)
    expect(useMapStore.getState().editableLambdaMap![0][0]).toBe(0)

    useMapStore.getState().updateLambdaCell(0, 0, 5000)
    expect(useMapStore.getState().editableLambdaMap![0][0]).toBe(2000)
  })

  it('keeps VE, Ignition, and Lambda undo histories independent', () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.getState().updateIgnitionCell(0, 0, 50)

    expect(useMapStore.getState().history.length).toBe(1)
    expect(useMapStore.getState().historyIgnition.length).toBe(1)
    expect(useMapStore.getState().historyLambda.length).toBe(0)

    useMapStore.getState().undoIgnition()
    expect(useMapStore.getState().editableIgnitionMap![0][0]).toBe(10)
    expect(useMapStore.getState().editableMap![0][0]).toBe(999) // VE untouched by Ignition undo
  })
})

describe('clear (Remover mapa)', () => {
  it('zera referências, edição, históricos e erro', async () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.setState({ lastError: 'x' })

    await useMapStore.getState().clear()

    const s = useMapStore.getState()
    expect([s.fileMap, s.ecuMap, s.axes, s.editableMap, s.editableIgnitionMap, s.editableLambdaMap, s.lastError])
      .toEqual([null, null, null, null, null, null, null])
    expect([s.history, s.future].every(h => h.length === 0)).toBe(true)
  })

  it('apaga a cópia persistida do mapa', async () => {
    vi.mocked(mapPersistence.clearMap).mockClear()
    await useMapStore.getState().clear()
    expect(mapPersistence.clearMap).toHaveBeenCalledTimes(1)
  })

  it('não altera logs, filtro nem runs de correção', async () => {
    const run = { id: 'r1' } as never
    useCorrectionStore.setState({ runs: [run], selectedRunId: 'r1' })
    const logs = useLogStore.getState().logs
    const filter = useFilterStore.getState().filter

    await useMapStore.getState().clear()

    expect(useCorrectionStore.getState().runs).toEqual([run])
    expect(useCorrectionStore.getState().selectedRunId).toBe('r1')
    expect(useLogStore.getState().logs).toBe(logs)
    expect(useFilterStore.getState().filter).toBe(filter)
    useCorrectionStore.setState({ runs: [], selectedRunId: null })
  })
})

describe('loadMap (Importar mapa)', () => {
  const file = new File(['x'], 'novo.csv')

  it('arquivo inválido mantém o mapa anterior e preenche lastError', async () => {
    vi.mocked(parseMapClient).mockRejectedValueOnce(new Error('CSV inválido'))
    useMapStore.getState().updateCell(0, 0, 999)

    await useMapStore.getState().loadMap(file)

    const s = useMapStore.getState()
    expect(s.lastError).toBe('CSV inválido')
    expect(s.isLoading).toBe(false)
    expect(s.fileMap!.name).toBe('test.csv')
    expect(s.editableMap![0][0]).toBe(999)
  })

  it('importação troca a referência, mantém a edição e limpa lastError', async () => {
    useMapStore.getState().updateCell(0, 0, 999)
    useMapStore.setState({ lastError: 'antigo' })
    vi.mocked(parseMapClient).mockResolvedValueOnce(parsedFile('novo.csv'))

    await useMapStore.getState().loadMap(file)

    const s = useMapStore.getState()
    expect(s.fileMap!.name).toBe('novo.csv')
    expect(s.fileMap!.cells![0][0]).toBe(700)
    expect(s.editableMap![0][0]).toBe(999)
    expect(s.history).toHaveLength(1)
    expect(s.lastError).toBeNull()
  })
})

const empty = () => useMapStore.setState({
  fileMap: null, ecuMap: null, axes: null, editableMap: null, editableIgnitionMap: null, editableLambdaMap: null,
  history: [], historyIgnition: [], historyLambda: [],
})

describe('importTables (importação por tabela)', () => {
  const state = () => useMapStore.getState()

  it('troca só a tabela escolhida da referência; a edição não muda', async () => {
    state().updateCell(0, 0, 999)
    await state().importTables(parsedFile('b.csv'), ['ve'])
    expect(state().fileMap!.cells![0][0]).toBe(700)
    expect(state().fileMap!.ignitionCells![0][0]).toBe(10)
    expect(state().fileMap!.origins.ve).toMatchObject({ kind: 'file', fileName: 'b.csv' })
    expect(state().editableMap![0][0]).toBe(999)
    expect(state().fileMap!.name).toBe('test.csv') // base inalterada
  })

  it('o arquivo base só muda quando a seleção cobre tudo o que está carregado', async () => {
    await state().importTables(parsedFile('b.csv'), ['ve', 'ignition', 'lambda'])
    expect([state().fileMap!.name, state().fileMap!.rawLines]).toEqual(['b.csv', ['b.csv']])
  })

  it('primeira importação preenche a edição', async () => {
    empty()
    await state().importTables(parsedFile('b.csv', ['ignition']), ['ignition'])
    expect([state().fileMap!.cells, state().editableMap]).toEqual([null, null])
    expect(state().editableIgnitionMap![0][0]).toBe(33)
    expect(state().axes!.rpmBreakpoints).toEqual([1000, 2000, 3000])
  })

  it('completa a edição só com os mesmos eixos', async () => {
    empty()
    await state().importTables(parsedFile('a.csv', ['ve']), ['axes', 've'])
    await state().importTables(parsedFile('b.csv', ['ignition'], [1, 2, 3]), ['axes', 'ignition'])
    expect(state().editableIgnitionMap).toBeNull()
    await state().importTables(parsedFile('c.csv', ['lambda']), ['axes', 'lambda'])
    expect(state().editableLambdaMap![0][0]).toBe(880)
  })

  it('uma edição ainda na fila é gravada junto com a importação', async () => {
    vi.useFakeTimers()
    try {
      vi.mocked(mapPersistence.updateEditableCells).mockClear()
      state().updateCell(0, 0, 999)
      await state().importTables(parsedFile('b.csv'), ['ve'])
      vi.advanceTimersByTime(1000)
      expect(mapPersistence.updateEditableCells).not.toHaveBeenCalled()
      expect(mapPersistence.saveMap).toHaveBeenLastCalledWith(
        expect.objectContaining({ fileMap: state().fileMap, editableCells: state().editableMap }),
      )
    } finally {
      vi.useRealTimers()
    }
  })

  it('arquivo com tabela incompleta aberto pela Início avisa', async () => {
    empty()
    vi.mocked(parseMapClient).mockResolvedValueOnce({ ...parsedFile('p.csv', ['ve']), incomplete: ['ignition'] })
    await state().loadMap(new File(['x'], 'p.csv'))
    expect(state().lastError).toContain('Ignição')
    expect(state().fileMap!.ignitionCells).toBeNull()
  })
})

describe('leitura, cópia e gravação', () => {
  const state = () => useMapStore.getState()
  const reading = (ids: TableId[] = ['ve'], rpm = [1000, 2000, 3000]): ParsedMapFile =>
    ({ ...parsedFile('ECU', ids, rpm), source: 'ecu' })

  it('a leitura só muda a referência ECU', async () => {
    state().updateCell(0, 0, 999)
    await state().applyReading(reading())
    expect(state().ecuMap!.cells![0][0]).toBe(700)
    expect(state().ecuMap!.origins.ve?.kind).toBe('ecu')
    expect(state().editableMap![0][0]).toBe(999)
    expect(state().fileMap!.cells![0][0]).toBe(100)
  })

  it('outros eixos descartam as tabelas ECU não lidas', async () => {
    await state().applyReading(reading(['ve', 'ignition']))
    await state().applyReading(reading(['ve'], [1, 2, 3]))
    expect(state().ecuMap!.ignitionCells).toBeNull()
    expect(state().ecuMap!.rpmBreakpoints).toEqual([1, 2, 3])
  })

  it('copiar é um passo de desfazer', async () => {
    await state().applyReading(reading())
    await state().copyToEdit('ecu', ['ve'])
    expect(state().editableMap![0][0]).toBe(700)
    state().undo()
    expect(state().editableMap![0][0]).toBe(100)
  })

  it('copiar com outros eixos traz os eixos e as outras tabelas ficam neles', async () => {
    await state().applyReading(reading(['ve'], [1, 2, 3]))
    await state().copyToEdit('ecu', ['ve'])
    expect(state().axes!.rpmBreakpoints).toEqual([1, 2, 3])
    expect(state().editableIgnitionMap![0][0]).toBe(10)
  })

  it('com outra quantidade de pontos as outras tabelas saem da edição', async () => {
    await state().applyReading(reading(['ve'], [1, 2, 3, 4]))
    await state().copyToEdit('ecu', ['ve'])
    expect(state().editableMap![0]).toHaveLength(4)
    expect([state().editableIgnitionMap, state().editableLambdaMap, state().history.length]).toEqual([null, null, 0])
  })

  it('o que a ECU confirmou vira a referência; linha sem eco fica como estava', async () => {
    await state().applyReading(reading())
    const axes = state().axes!
    await state().applyWritten(axes, { ve: new Map([[0, [111, 111, 111]]]) })
    expect(state().ecuMap!.cells).toEqual([[111, 111, 111], [700, 700, 700]])
    expect(state().editableMap![0][0]).toBe(100)
  })

  it('tabela que a referência não tinha só entra inteira', async () => {
    await state().applyWritten(state().axes!, { ve: new Map([[0, [1, 1, 1]]]) })
    expect(state().ecuMap).toBeNull()
    await state().applyWritten(state().axes!, { ve: new Map([[0, [1, 1, 1]], [1, [2, 2, 2]]]) })
    expect(state().ecuMap!.cells).toEqual([[1, 1, 1], [2, 2, 2]])
  })
})
