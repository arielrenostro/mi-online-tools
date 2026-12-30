import { create } from 'zustand'
import { useLiveStore } from './liveStore'
import { useMapStore } from './mapStore'
import { readingNeedsChoice, TABLE_IDS, TABLE_NAMES, type ImportItem } from '@/utils/mapImport'
import type { ParsedMapFile, TableId } from '@/types/map'

interface EcuReadState {
  /** `null` = nada em curso. */
  progress: { done: number; total: number } | null
  /** Resultado a contar ao usuário: o que falhou. */
  error: string | null
  /** Leitura esperando o usuário escolher o que aplicar. */
  pending: ParsedMapFile | null
  read(tables: TableId[]): Promise<void>
  apply(selection: ImportItem[]): Promise<void>
  discard(): void
}

export const useEcuReadStore = create<EcuReadState>()((set, get) => ({
  progress: null,
  error: null,
  pending: null,

  async read(tables) {
    if (get().progress) return
    set({ progress: { done: 0, total: 2 + tables.length * 16 }, error: null, pending: null })
    try {
      const file = await useLiveStore.getState().readMap(tables, (done, total) => set({ progress: { done, total } }))
      const failed = file.incomplete.map(id => TABLE_NAMES[id]).join(', ')
      if (failed) set({ error: `A ECU não respondeu por completo: ${failed}. O que estava carregado continua.` })
      const map = useMapStore.getState()
      const edited = { ve: map.isDirty, ignition: map.isDirtyIgnition, lambda: map.isDirtyLambda }
      if (readingNeedsChoice(map.originalMap, file, edited)) set({ pending: file })
      else await map.importTables(file, ['axes', ...TABLE_IDS.filter(id => file.tables[id])])
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Não foi possível ler a ECU.' })
    } finally {
      set({ progress: null })
    }
  },

  async apply(selection) {
    const file = get().pending
    set({ pending: null })
    if (file) await useMapStore.getState().importTables(file, selection)
  },

  discard: () => set({ pending: null }),
}))
