import { describe, it, expect, beforeEach, vi } from 'vitest'

// `hoisted`: o store de gravações lê o localStorage já ao ser importado.
const ls = vi.hoisted(() => new Map<string, unknown>())
vi.mock('./localStorage', () => ({
  lsGet:   vi.fn((k: string) => (ls.has(k) ? ls.get(k) : null)),
  lsSet:   vi.fn((k: string, v: unknown) => { ls.set(k, v) }),
  lsClear: vi.fn((k: string) => { ls.delete(k) }),
}))
vi.mock('./runPersistence', () => ({
  saveRun:     vi.fn(async () => {}),
  deleteRun:   vi.fn(async () => {}),
  loadAllRuns: vi.fn(async () => []),
}))
vi.mock('./legacySnapshotPersistence', () => ({
  loadLegacySnapshot:  vi.fn(async () => undefined),
  clearLegacySnapshot: vi.fn(async () => {}),
}))
vi.mock('./mapPersistence', () => ({
  loadMap: vi.fn(async () => undefined),
}))
vi.mock('./logPersistence', () => ({
  loadAllLogs: vi.fn(async () => []),
  saveLog:     vi.fn(async () => {}),
}))

vi.mock('./recordingPersistence', () => ({
  recoverRecordings: vi.fn(async () => []),
  recordingStorage:  { list: vi.fn(async () => []) },
}))

import * as recordingPersistence from './recordingPersistence'
import { useRecordingStore } from '@/store/recordingStore'
import { restoreCorrection, restoreSession } from './sessionRestorer'
import * as runPersistence from './runPersistence'
import * as legacy from './legacySnapshotPersistence'
import * as mapPersistence from './mapPersistence'
import { useCorrectionStore } from '@/store/correctionStore'
import { useFilterStore } from '@/store/filterStore'
import { useCorrectionSettingsStore, DEFAULT_CORRECTION_SETTINGS } from '@/store/correctionSettingsStore'
import { useMapStore } from '@/store/mapStore'
import { useSignalRangesStore } from '@/store/signalRangesStore'
import { useXYStore } from '@/store/xyStore'
import { useTimeStore } from '@/store/timeStore'
import { useUIStore, flattenPanels } from '@/store/uiStore'
import { cloneFilter, DEFAULT_FILTER, filtersEqual } from '@/types/filter'
import type { CorrectionRun } from '@/types/correction'
import type { MapModel } from '@/types/map'

const MAP: MapModel = {
  name: 'm.csv', rawLines: [], rpmBreakpoints: [3200, 3600], mapBreakpoints: [90, 80],
  cells: [[500, 500], [500, 500]], ignitionCells: [], lambdaCells: [], origins: {},
}

const LEGACY_FILTERS = {
  lambdaLoop: [1, 2], minClt: 70, minLambda: 0.7, maxLambda: 1.2,
  maxDeltaTps: 5, maxDeltaMap: 5, maxDeltaLambdaTarget: 0.03, skipFirstClosedLoop: 0, skipFirstOpenLoop: 10,
}

const LEGACY_SNAPSHOT = {
  cells: [[{ n: 3, mean: 55, median: 55 }, { n: 0, mean: null, median: null, mode: null }], [{ n: 0, mean: null, median: null, mode: null }, { n: 0, mean: null, median: null, mode: null }]],
  generatedAt: Date.UTC(2026, 0, 2, 12, 0),
  provenance: { logFilenames: ['a.csv', 'b.csv'], timeRange: { start_ms: 1000, end_ms: 5000 }, filters: LEGACY_FILTERS },
}

function aRun(id: string, createdAt: number): CorrectionRun {
  return { id, name: id, createdAt, breakpoints: { map: [90, 80], rpm: [3200, 3600] }, samples: new Float64Array([90, 3200, 55]), recipe: { logs: [], filter: null } }
}

beforeEach(() => {
  ls.clear()
  vi.clearAllMocks()
  vi.mocked(runPersistence.loadAllRuns).mockResolvedValue([])
  vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(undefined)
  vi.mocked(mapPersistence.loadMap).mockResolvedValue(undefined)
  useCorrectionStore.setState({ runs: [], selectedRunId: null, hasUnseenRun: false })
  useFilterStore.getState().hydrate({})
  useMapStore.setState({ fileMap: null, ecuMap: null, axes: null, editableMap: null })
  useCorrectionSettingsStore.setState({ values: DEFAULT_CORRECTION_SETTINGS })
  useSignalRangesStore.setState({ overrides: {} })
})

describe('restoreCorrection — runs', () => {
  it('restores the saved history and the selected run', async () => {
    vi.mocked(runPersistence.loadAllRuns).mockResolvedValue([aRun('a', 1), aRun('b', 2)])
    ls.set('miot:correction-selected-run', 'a')
    await restoreCorrection()
    const s = useCorrectionStore.getState()
    expect(s.runs.map(r => r.id)).toEqual(['b', 'a'])
    expect(s.selectedRunId).toBe('a')
  })

  it('keeps a restored run without samples in the history, selected and not discarded', async () => {
    vi.mocked(runPersistence.loadAllRuns).mockResolvedValue([{ ...aRun('old', 1), samples: null }])
    ls.set('miot:correction-selected-run', 'old')
    await restoreCorrection()
    const s = useCorrectionStore.getState()
    expect(s.runs.map(r => r.id)).toEqual(['old'])
    expect(s.runs[0].samples).toBeNull()
    expect(s.selectedRunId).toBe('old')
  })

  it('an unreadable run store leaves the history empty without throwing', async () => {
    vi.mocked(runPersistence.loadAllRuns).mockRejectedValue(new Error('boom'))
    await expect(restoreCorrection()).resolves.toBeUndefined()
    expect(useCorrectionStore.getState().runs).toEqual([])
  })
})

describe('restoreCorrection — migrating the former single snapshot', () => {
  it('turns it into the first run, selected, with the map breakpoints, then deletes the old one', async () => {
    useMapStore.setState({ axes: MAP })
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(LEGACY_SNAPSHOT)

    await restoreCorrection()

    const s = useCorrectionStore.getState()
    expect(s.runs).toHaveLength(1)
    const run = s.runs[0]
    expect(s.selectedRunId).toBe(run.id)
    expect(run.breakpoints).toEqual({ map: [90, 80], rpm: [3200, 3600] })
    expect(run.cells).toEqual(LEGACY_SNAPSHOT.cells)
    expect(run.samples).toBeNull() // the old snapshot has no samples: listed, but not usable until generated again
    expect(run.createdAt).toBe(LEGACY_SNAPSHOT.generatedAt)
    expect(run.recipe.logs.map(l => [l.filename, l.hash])).toEqual([['a.csv', null], ['b.csv', null]])
    expect(run.recipe.globalTimeRange).toEqual({ start_ms: 1000, end_ms: 5000 })
    expect(run.recipe.filter!.ranges['CLT']).toEqual({ enabled: true, min: 70, max: null })
    expect(runPersistence.saveRun).toHaveBeenCalledWith(run)
    expect(legacy.clearLegacySnapshot).toHaveBeenCalledTimes(1)
  })

  it('does not delete the old snapshot when saving the run fails', async () => {
    useMapStore.setState({ axes: MAP })
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(LEGACY_SNAPSHOT)
    vi.mocked(runPersistence.saveRun).mockRejectedValueOnce(new Error('disk full'))
    await restoreCorrection()
    expect(legacy.clearLegacySnapshot).not.toHaveBeenCalled()
    expect(useCorrectionStore.getState().runs).toEqual([])
  })

  it('without a restored map the old snapshot is dropped (its breakpoints are unknown)', async () => {
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(LEGACY_SNAPSHOT)
    await restoreCorrection()
    expect(useCorrectionStore.getState().runs).toEqual([])
    expect(runPersistence.saveRun).not.toHaveBeenCalled()
    expect(legacy.clearLegacySnapshot).toHaveBeenCalledTimes(1)
  })

  it('without an old snapshot the history stays empty', async () => {
    useMapStore.setState({ axes: MAP })
    await restoreCorrection()
    expect(useCorrectionStore.getState().runs).toEqual([])
    expect(runPersistence.saveRun).not.toHaveBeenCalled()
  })

  it('restoring again does not duplicate the migrated run', async () => {
    useMapStore.setState({ axes: MAP })
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValueOnce(LEGACY_SNAPSHOT).mockResolvedValue(undefined)
    let saved: CorrectionRun[] = []
    vi.mocked(runPersistence.saveRun).mockImplementation(async r => { saved = [r] })
    vi.mocked(runPersistence.loadAllRuns).mockImplementation(async () => saved)

    await restoreCorrection()
    useCorrectionStore.setState({ runs: [], selectedRunId: null })
    await restoreCorrection()

    expect(useCorrectionStore.getState().runs).toHaveLength(1)
    expect(runPersistence.saveRun).toHaveBeenCalledTimes(1)
  })

  it('when runs already exist an old snapshot left behind is just cleared', async () => {
    useMapStore.setState({ axes: MAP })
    vi.mocked(runPersistence.loadAllRuns).mockResolvedValue([aRun('a', 1)])
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(LEGACY_SNAPSHOT)
    await restoreCorrection()
    expect(useCorrectionStore.getState().runs.map(r => r.id)).toEqual(['a'])
    expect(runPersistence.saveRun).not.toHaveBeenCalled()
    expect(legacy.clearLegacySnapshot).toHaveBeenCalledTimes(1)
  })
})

describe('restoreCorrection — filter', () => {
  it('restores the saved filter and the visibility toggle', async () => {
    const f = cloneFilter(DEFAULT_FILTER)
    f.ranges['MAP'] = { enabled: true, min: 80, max: 120 }
    ls.set('miot:correction-filter', f)
    ls.set('miot:correction-show-filtered', false)
    await restoreCorrection()
    expect(useFilterStore.getState().filter.ranges['MAP']).toEqual({ enabled: true, min: 80, max: 120 })
    expect(useFilterStore.getState().showFilteredPoints).toBe(false)
  })

  it('restores a filter saved without the "before" skips with them off and the rest intact', async () => {
    const saved = cloneFilter(DEFAULT_FILTER) as unknown as Record<string, unknown>
    delete saved.skipBeforeClosed
    delete saved.skipBeforeOpen
    saved.ranges = { ...(saved.ranges as object), MAP: { enabled: true, min: 80, max: 120 } }
    ls.set('miot:correction-filter', saved)
    await restoreCorrection()
    const f = useFilterStore.getState().filter
    expect(f.skipBeforeClosed.enabled).toBe(false)
    expect(f.skipBeforeOpen.enabled).toBe(false)
    expect(f.ranges['MAP']).toEqual({ enabled: true, min: 80, max: 120 })
    expect(f.skipClosed).toEqual(DEFAULT_FILTER.skipClosed)
  })

  it('restores a filter saved without the settling criteria with them off and the rest intact', async () => {
    const saved = cloneFilter(DEFAULT_FILTER) as unknown as Record<string, unknown>
    for (const key of ['holdPedal', 'holdMap', 'holdGear', 'stablePedal', 'stableMap']) delete saved[key]
    saved.ranges = { ...(saved.ranges as object), MAP: { enabled: true, min: 80, max: 120 } }
    ls.set('miot:correction-filter', saved)
    await restoreCorrection()
    const f = useFilterStore.getState().filter
    for (const key of ['holdPedal', 'holdMap', 'holdGear', 'stablePedal', 'stableMap'] as const) expect(f[key]).toEqual({ ...DEFAULT_FILTER[key], enabled: false })
    expect(f.ranges['MAP']).toEqual({ enabled: true, min: 80, max: 120 })
    expect(f.skipClosed).toEqual(DEFAULT_FILTER.skipClosed)
  })

  it('restores a filter saved with settling criteria enabled', async () => {
    const f0 = cloneFilter(DEFAULT_FILTER)
    f0.holdGear = { enabled: true, n: 30 }
    f0.stableMap = { enabled: true, value: 3, n: 40 }
    ls.set('miot:correction-filter', f0)
    await restoreCorrection()
    const f = useFilterStore.getState().filter
    expect(f.holdGear).toEqual({ enabled: true, n: 30 })
    expect(f.stableMap).toEqual({ enabled: true, value: 3, n: 40 })
  })

  it('converts a filter saved in the old format, writes the new key and removes the old one', async () => {
    ls.set('miot:correction-filters', LEGACY_FILTERS)
    await restoreCorrection()
    const f = useFilterStore.getState().filter
    expect(f.ranges['CLT']).toEqual({ enabled: true, min: 70, max: null })
    expect(f.ranges['Lambda 1']).toEqual({ enabled: true, min: 0.7, max: 1.2 })
    expect(f.skipClosed.enabled).toBe(false)
    expect(f.ranges['MAP'].enabled).toBe(false)
    expect(ls.has('miot:correction-filters')).toBe(false)
    expect(ls.get('miot:correction-filter')).toBeDefined()
  })

  it('an unreadable filter falls back to the default without an error', async () => {
    ls.set('miot:correction-filter', 'garbage')
    await expect(restoreCorrection()).resolves.toBeUndefined()
    expect(filtersEqual(useFilterStore.getState().filter, DEFAULT_FILTER)).toBe(true)
  })
})

describe('restoreSession — ordering', () => {
  it('migrates the old snapshot with the breakpoints of the map restored in the same session', async () => {
    vi.mocked(mapPersistence.loadMap).mockResolvedValue({
      originalModel: MAP, editableCells: null, editableIgnitionCells: null, editableLambdaCells: null,
      savedAt: 0,
    })
    vi.mocked(legacy.loadLegacySnapshot).mockResolvedValue(LEGACY_SNAPSHOT)

    await restoreSession()

    const runs = useCorrectionStore.getState().runs
    expect(runs).toHaveLength(1)
    expect(runs[0].breakpoints.map).toEqual([90, 80])
  })
})

describe('restoreSession — correction settings', () => {
  it('restores the saved confidence constant k', async () => {
    ls.set('miot:correction-settings', { confidenceK: 35 })
    await restoreSession()
    expect(useCorrectionSettingsStore.getState().values.confidenceK).toBe(35)
  })

  it('keeps the default k when nothing or garbage was saved', async () => {
    await restoreSession()
    expect(useCorrectionSettingsStore.getState().values.confidenceK).toBe(100)
    ls.set('miot:correction-settings', { confidenceK: 'abc' })
    await restoreSession()
    expect(useCorrectionSettingsStore.getState().values.confidenceK).toBe(100)
  })
})

describe('restoreSession — signal ranges', () => {
  it('restores the saved ranges', async () => {
    ls.set('miot:signal-ranges', { MAP: { min: 0, max: 400 }, 'Lambda 1': { min: 0.9, max: 1.1 } })
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({ MAP: { min: 0, max: 400 }, 'Lambda 1': { min: 0.9, max: 1.1 } })
  })

  it('keeps the valid entries and drops invalid or unknown ones without an error', async () => {
    ls.set('miot:signal-ranges', { MAP: { min: 0, max: 400 }, RPM: { min: 9, max: 1 }, Fantasma: { min: 0, max: 1 } })
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({ MAP: { min: 0, max: 400 } })
  })

  it('uses the defaults when nothing or garbage was saved', async () => {
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({})
    ls.set('miot:signal-ranges', 'lixo')
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({})
  })
})

describe('restoreSession — nome antigo "Turbo Target" vira "Boost Target"', () => {
  it('faixa de eixo personalizada', async () => {
    ls.set('miot:signal-ranges', { 'Turbo Target': { min: 0, max: 300 } })
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({ 'Boost Target': { min: 0, max: 300 } })
  })

  it('faixa salva com os dois nomes: a do nome atual vence', async () => {
    ls.set('miot:signal-ranges', { 'Boost Target': { min: 0, max: 250 }, 'Turbo Target': { min: 0, max: 300 } })
    await restoreSession()
    expect(useSignalRangesStore.getState().overrides).toEqual({ 'Boost Target': { min: 0, max: 250 } })
  })

  it('escolha do XY, sem duplicar', async () => {
    ls.set('miot:xy', { xSignal: 'Turbo Target', ySignals: ['MAP', 'Turbo Target', 'Boost Target'] })
    await restoreSession()
    expect(useXYStore.getState().xSignal).toBe('Boost Target')
    expect(useXYStore.getState().ySignals).toEqual(['MAP', 'Boost Target'])
  })

  it('sinal do sparkline', async () => {
    ls.set('miot:time', { sparklineSensor: 'Turbo Target' })
    await restoreSession()
    expect(useTimeStore.getState().sparklineSensor).toBe('Boost Target')
  })

  it('painéis dos Gráficos (mesma posição, sem duplicar) e visibilidade de colunas', async () => {
    ls.set('miot:ui', {
      chartLayout: { type: 'panel', panelId: 'a', signals: ['Boost', 'Turbo Target', 'Boost Target'], height: 400 },
      columnVisibility: { 'Turbo Target': false, MAP: true },
    })
    await restoreSession()
    const ui = useUIStore.getState()
    expect(flattenPanels(ui.chartLayout)[0].signals).toEqual(['Boost', 'Boost Target'])
    expect(ui.columnVisibility).toEqual({ 'Boost Target': false, MAP: true })
  })

  it('visibilidade salva com os dois nomes: a do nome atual vence', async () => {
    ls.set('miot:ui', { columnVisibility: { 'Turbo Target': false, 'Boost Target': true } })
    await restoreSession()
    expect(useUIStore.getState().columnVisibility).toEqual({ 'Boost Target': true })
  })
})

describe('gravações', () => {
  const meta = { id: 'a', filename: 'a.csv', startedAt: 1, durationMs: 0, bytes: 1, rows: 1, chunks: 1, closed: true }

  it('fecha as interrompidas e carrega a lista', async () => {
    vi.mocked(recordingPersistence.recordingStorage.list).mockResolvedValue([meta])
    await restoreSession()
    expect(recordingPersistence.recoverRecordings).toHaveBeenCalled()
    expect(useRecordingStore.getState().list).toEqual([meta])
  })

  it('falha nas gravações não impede o resto da restauração', async () => {
    vi.mocked(recordingPersistence.recoverRecordings).mockRejectedValueOnce(new Error('x'))
    vi.mocked(recordingPersistence.recordingStorage.list).mockRejectedValueOnce(new Error('x'))
    const { useSessionStore } = await import('@/store/sessionStore')
    useSessionStore.setState({ isRestoring: true })
    await restoreSession()
    expect(useSessionStore.getState().isRestoring).toBe(false)
  })
})

describe('restoreSession — mapa salvo antes das referências', () => {
  const entry = { savedAt: 123 }
  const file = { kind: 'file' as const, fileName: 'm.csv', importedAt: 123 }
  const ecu = { kind: 'ecu' as const, readAt: 456 }
  const edits = { editableCells: [[600, 500], [500, 500]], editableIgnitionCells: MAP.ignitionCells, editableLambdaCells: MAP.lambdaCells }

  async function restore(originalModel: MapModel) {
    vi.mocked(mapPersistence.loadMap).mockResolvedValue({ ...entry, ...edits, originalModel })
    await restoreSession()
    return useMapStore.getState()
  }

  it('sem origens: tudo vem do arquivo salvo, com as edições', async () => {
    const { origins: _, ...old } = MAP
    const s = await restore(old as MapModel)
    expect(s.fileMap!.origins).toEqual({ ve: file, ignition: file, lambda: file })
    expect(s.ecuMap).toBeNull()
    expect(s.editableMap![0][0]).toBe(600)
    expect(s.axes!.rpmBreakpoints).toEqual(MAP.rpmBreakpoints)
  })

  it('só da ECU: não há referência de arquivo', async () => {
    const lines = ['#I20;3200;3600', '#I21;80;90', '#F01;500;500']
    const s = await restore({ ...MAP, name: 'ECU', rawLines: lines, origins: { ve: ecu, ignition: ecu, lambda: ecu } })
    expect(s.fileMap).toBeNull()
    expect(s.ecuMap!.rawLines).toEqual(lines.slice(0, 2))
    expect(s.editableMap![0][0]).toBe(600)
  })

  it('misto: cada tabela na sua referência e todas as edições preservadas', async () => {
    const s = await restore({ ...MAP, rawLines: ['outra linha'], origins: { ve: ecu, ignition: file, lambda: file } })
    expect([s.fileMap!.cells, s.fileMap!.ignitionCells]).toEqual([null, MAP.ignitionCells])
    expect([s.ecuMap!.cells, s.ecuMap!.ignitionCells]).toEqual([MAP.cells, null])
    expect(s.editableMap![0][0]).toBe(600)
    expect(s.editableIgnitionMap).toEqual(MAP.ignitionCells)
  })

  it('o formato novo volta como foi salvo', async () => {
    vi.mocked(mapPersistence.loadMap).mockResolvedValue({
      ...entry, fileMap: null, ecuMap: MAP, axes: null,
      editableCells: null, editableIgnitionCells: null, editableLambdaCells: null,
    })
    await restoreSession()
    expect([useMapStore.getState().ecuMap, useMapStore.getState().editableMap]).toEqual([MAP, null])
  })
})
