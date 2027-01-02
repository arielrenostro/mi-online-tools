import { toastError } from './toastStore'
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { Axes, MapModel, ParsedMapFile, TableId } from '@/types/map'
import { parseMapClient }    from '@/parsers/mapParser'
import * as mapPersistence   from '@/persistence/mapPersistence'
import { debounce }          from '@/utils/debounce'
import { TABLE_IDS, TABLE_NAMES, mergeImport, planImport, tableCells, type ImportItem } from '@/utils/mapImport'
import { axesOf, mergeReading, planCopy, sameAxes, type EditTables } from '@/utils/mapReference'

const MAX_HISTORY = 50

interface MapState {
  /** Referência do arquivo importado; as linhas dele são a base da exportação. */
  fileMap: MapModel | null
  /** Referência do que foi lido (ou gravado) na ECU. */
  ecuMap:  MapModel | null
  /** Eixos do mapa em edição; `null` = nenhuma tabela em edição. */
  axes:    Axes | null
  isLoading: boolean
  lastError: string | null

  editableMap: number[][] | null
  history:     number[][][]
  future:      number[][][]

  editableIgnitionMap: number[][] | null
  historyIgnition:     number[][][]
  futureIgnition:      number[][][]

  editableLambdaMap: number[][] | null
  historyLambda:     number[][][]
  futureLambda:      number[][][]
}

/** Linhas confirmadas pela ECU: índice interno (maior MAP primeiro) → valores. */
export type WrittenRows = Partial<Record<TableId, Map<number, number[]>>>

interface MapActions {
  /** Importa tudo o que o arquivo oferece. */
  loadMap(file: File): Promise<void>
  /** Lê o arquivo sem mudar nada; `null` (com `lastError`) quando não é um mapa. */
  readMapFile(file: File): Promise<ParsedMapFile | null>
  /** Substitui as tabelas escolhidas da referência do arquivo; na edição entram só as que faltam. */
  importTables(file: ParsedMapFile, selection: ImportItem[]): Promise<void>
  /** Uma leitura da ECU entra só na referência ECU. */
  applyReading(file: ParsedMapFile): Promise<void>
  /** Copia as tabelas de uma referência para a edição (um passo de desfazer por tabela). */
  copyToEdit(source: 'file' | 'ecu', tables: TableId[]): Promise<void>
  /** O que a ECU confirmou de uma gravação passa a ser a referência ECU. */
  applyWritten(axes: Axes, rows: WrittenRows): Promise<void>
  updateCell(row: number, col: number, value: number): void
  bulkUpdateCells(changes: { row: number; col: number; value: number }[]): void
  clear(): Promise<void>
  hydrate(data: {
    fileMap:               MapModel | null
    ecuMap:                MapModel | null
    axes:                  Axes | null
    editableCells:         number[][] | null
    editableIgnitionCells: number[][] | null
    editableLambdaCells:   number[][] | null
  }): void
  undo(): void
  redo(): void

  updateIgnitionCell(row: number, col: number, value: number): void
  bulkUpdateIgnitionCells(changes: { row: number; col: number; value: number }[]): void
  undoIgnition(): void
  redoIgnition(): void

  updateLambdaCell(row: number, col: number, value: number): void
  bulkUpdateLambdaCells(changes: { row: number; col: number; value: number }[]): void
  undoLambda(): void
  redoLambda(): void
}

const initial: MapState = {
  fileMap: null, ecuMap: null, axes: null,
  isLoading: false, lastError: null,
  editableMap: null, history: [], future: [],
  editableIgnitionMap: null, historyIgnition: [], futureIgnition: [],
  editableLambdaMap:   null, historyLambda:   [], futureLambda:   [],
}

const _saveVeDebounced = debounce(async (cells: number[][]) => {
  try { await mapPersistence.updateEditableCells(cells) } catch { /* non-fatal */ }
}, 300)

const _saveIgnitionDebounced = debounce(async (cells: number[][]) => {
  try { await mapPersistence.updateIgnitionCells(cells) } catch { /* non-fatal */ }
}, 300)

const _saveLambdaDebounced = debounce(async (cells: number[][]) => {
  try { await mapPersistence.updateLambdaCells(cells) } catch { /* non-fatal */ }
}, 300)

function snap(m: number[][]): number[][] { return m.map(r => [...r]) }

/** Edições ainda na fila não podem cair por cima do que vai ser gravado agora. */
function cancelPendingSaves() {
  _saveVeDebounced.cancel()
  _saveIgnitionDebounced.cancel()
  _saveLambdaDebounced.cancel()
}

function pushHistory(history: number[][][], current: number[][]): number[][][] {
  const next = [...history, snap(current)]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

function clamp(min: number, max: number) {
  return (v: number) => Math.max(min, Math.min(max, Math.round(v)))
}

/** Onde cada tabela em edição mora no estado. */
const EDIT = {
  ve:       { cells: 'editableMap',         history: 'history',         future: 'future',         clamp: clamp(100, 9999), save: _saveVeDebounced },
  ignition: { cells: 'editableIgnitionMap', history: 'historyIgnition', future: 'futureIgnition', clamp: clamp(0, 100),    save: _saveIgnitionDebounced },
  lambda:   { cells: 'editableLambdaMap',   history: 'historyLambda',   future: 'futureLambda',   clamp: clamp(0, 2000),   save: _saveLambdaDebounced },
} as const

export function editTables(s: Pick<MapState, 'editableMap' | 'editableIgnitionMap' | 'editableLambdaMap'>): EditTables {
  return { ve: s.editableMap, ignition: s.editableIgnitionMap, lambda: s.editableLambdaMap }
}

export const useMapStore = create<MapState & MapActions>()(
  subscribeWithSelector((set, get) => {
  /** Grava referências e edição de uma vez, depois de uma mudança que não é edição de célula. */
  async function persist() {
    const s = get()
    try {
      await mapPersistence.saveMap({
        fileMap: s.fileMap, ecuMap: s.ecuMap, axes: s.axes,
        editableCells: s.editableMap, editableIgnitionCells: s.editableIgnitionMap, editableLambdaCells: s.editableLambdaMap,
      })
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Não foi possível salvar o mapa.')
    }
  }

  /** O erro fica no estado e é contado por toast. */
  function fail(lastError: string) {
    set({ lastError })
    toastError(lastError)
  }

  function change(id: TableId, changes: { row: number; col: number; value: number }[]) {
    const keys = EDIT[id]
    const current = get()[keys.cells]
    if (!current) return
    const next = snap(current)
    for (const { row, col, value } of changes) next[row][col] = keys.clamp(value)
    set({ [keys.cells]: next, [keys.history]: pushHistory(get()[keys.history], current), [keys.future]: [] })
    keys.save(next)
  }

  function undoTable(id: TableId) {
    const keys = EDIT[id]
    const current = get()[keys.cells]
    const history = get()[keys.history]
    if (!history.length || !current) return
    const prev = history[history.length - 1]
    set({
      [keys.cells]:   prev,
      [keys.history]: history.slice(0, -1),
      [keys.future]:  [snap(current), ...get()[keys.future]].slice(0, MAX_HISTORY),
    })
    keys.save(prev)
  }

  function redoTable(id: TableId) {
    const keys = EDIT[id]
    const current = get()[keys.cells]
    const future = get()[keys.future]
    if (!future.length || !current) return
    const next = future[0]
    set({ [keys.cells]: next, [keys.history]: pushHistory(get()[keys.history], current), [keys.future]: future.slice(1) })
    keys.save(next)
  }

  return {
    ...initial,

    async loadMap(file) {
      const parsed = await get().readMapFile(file)
      if (!parsed) return
      await get().importTables(parsed, ['axes', ...(Object.keys(parsed.tables) as TableId[])])
      if (parsed.incomplete.length > 0) {
        const names = parsed.incomplete.map(id => TABLE_NAMES[id]).join(', ')
        fail(`Incompleta no arquivo e não carregada: ${names}.`)
      }
    },

    async readMapFile(file) {
      set({ isLoading: true, lastError: null })
      try {
        const parsed = await parseMapClient(file)
        set({ isLoading: false })
        return parsed
      } catch (err) {
        set({ isLoading: false })
        fail(err instanceof Error ? err.message : 'Erro ao parsear mapa.')
        return null
      }
    },

    async importTables(file, selection) {
      const current = get().fileMap
      if (!planImport(current, file, selection).allowed) return
      cancelPendingSaves()
      const fileMap = mergeImport(current, file, selection, Date.now())
      const axes = get().axes ?? axesOf(fileMap)
      // Na edição entram só as tabelas que ela não tem, e só se os pontos forem os mesmos.
      const added: Record<string, unknown> = {}
      if (sameAxes(axes, fileMap)) {
        for (const id of TABLE_IDS) {
          const cells = tableCells(fileMap, id)
          if (selection.includes(id) && cells && !get()[EDIT[id].cells]) added[EDIT[id].cells] = snap(cells)
        }
      }
      const editing = Object.keys(added).length > 0
      set({ fileMap, lastError: null, ...added, ...(editing ? { axes } : {}) })
      await persist()
    },

    async applyReading(file) {
      cancelPendingSaves()
      set({ ecuMap: mergeReading(get().ecuMap, file, Date.now()) })
      await persist()
    },

    async copyToEdit(source, ids) {
      const state = get()
      const ref = source === 'file' ? state.fileMap : state.ecuMap
      if (!ref) return
      const plan = planCopy(state.axes, editTables(state), ref, ids)
      if (plan.tables.length === 0) return
      cancelPendingSaves()
      const patch: Record<string, unknown> = { axes: axesOf(ref) }
      for (const id of plan.tables) {
        const keys = EDIT[id]
        const current = state[keys.cells]
        patch[keys.cells] = snap(tableCells(ref, id)!)
        // Com outra quantidade de pontos o que havia antes não cabe mais: não há o que desfazer.
        patch[keys.history] = current && !plan.resizes ? pushHistory(state[keys.history], current) : []
        patch[keys.future] = []
      }
      for (const id of plan.removed) {
        const keys = EDIT[id]
        Object.assign(patch, { [keys.cells]: null, [keys.history]: [], [keys.future]: [] })
      }
      set(patch)
      await persist()
    },

    async applyWritten(axes, rows) {
      cancelPendingSaves()
      const previous = get().ecuMap
      // Outra quantidade de pontos: o que estava guardado não serve mais.
      const base = previous && previous.rpmBreakpoints.length === axes.rpmBreakpoints.length
        && previous.mapBreakpoints.length === axes.mapBreakpoints.length ? previous : null
      const ecuMap: MapModel = base ? { ...base, ...axesOf(axes) } : {
        name: 'ECU', rawLines: [], ...axesOf(axes),
        cells: null, ignitionCells: null, lambdaCells: null, origins: {},
      }
      const keys = { ve: 'cells', ignition: 'ignitionCells', lambda: 'lambdaCells' } as const
      for (const id of TABLE_IDS) {
        const written = rows[id]
        if (!written || written.size === 0) continue
        const current = tableCells(ecuMap, id)
        // Uma tabela que a referência não tinha só entra inteira.
        if (!current && written.size < axes.mapBreakpoints.length) continue
        ecuMap[keys[id]] = axes.mapBreakpoints.map((_, i) => [...(written.get(i) ?? current![i])])
        ecuMap.origins = { ...ecuMap.origins, [id]: { kind: 'ecu', readAt: Date.now() } }
      }
      if (TABLE_IDS.every(id => tableCells(ecuMap, id) === null)) return
      set({ ecuMap })
      await persist()
    },

    updateCell:      (row, col, value) => change('ve', [{ row, col, value }]),
    bulkUpdateCells: changes => change('ve', changes),
    undo:            () => undoTable('ve'),
    redo:            () => redoTable('ve'),

    updateIgnitionCell:      (row, col, value) => change('ignition', [{ row, col, value }]),
    bulkUpdateIgnitionCells: changes => change('ignition', changes),
    undoIgnition:            () => undoTable('ignition'),
    redoIgnition:            () => redoTable('ignition'),

    updateLambdaCell:      (row, col, value) => change('lambda', [{ row, col, value }]),
    bulkUpdateLambdaCells: changes => change('lambda', changes),
    undoLambda:            () => undoTable('lambda'),
    redoLambda:            () => redoTable('lambda'),

    async clear() {
      cancelPendingSaves()
      set(initial)
      await mapPersistence.clearMap()
    },

    hydrate({ fileMap, ecuMap, axes, editableCells, editableIgnitionCells, editableLambdaCells }) {
      set({
        ...initial,
        fileMap, ecuMap, axes,
        editableMap:         editableCells,
        editableIgnitionMap: editableIgnitionCells,
        editableLambdaMap:   editableLambdaCells,
      })
    },
  }
  })
)
