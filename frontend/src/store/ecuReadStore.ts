import { create } from 'zustand'
import { useLiveStore } from './liveStore'
import { useMapStore } from './mapStore'
import { toastError, toastInfo } from './toastStore'
import { TABLE_IDS, TABLE_NAMES } from '@/utils/mapImport'
import type { SettingsGroupId, TableId } from '@/types/map'
import { GROUP_IDS, GROUP_NAMES } from '@/utils/mapSettings'
import { readTotal } from '@/live/master/readMap'

interface EcuReadState {
  /** `null` = nada em curso. */
  progress: { done: number; total: number } | null
  /** Lê eixos e tabelas para a referência ECU; a edição não muda. */
  read(tables: TableId[], groups?: SettingsGroupId[]): Promise<boolean>
  /** Lê tudo e substitui a edição — só com a leitura completa. */
  readAndCopy(): Promise<void>
}

export const useEcuReadStore = create<EcuReadState>()((set, get) => {
  /** Lê para a referência; devolve o que falhou, ou `null`. */
  async function fetchMap(tables: TableId[], groups: SettingsGroupId[]): Promise<string | null> {
    set({ progress: { done: 0, total: readTotal(tables, groups) } })
    try {
      const file = await useLiveStore.getState().readMap(tables, (done, total) => set({ progress: { done, total } }), groups)
      const failed = [
        ...file.incomplete.map(id => TABLE_NAMES[id]), ...(file.incompleteSettings ?? []).map(g => GROUP_NAMES[g]),
      ].join(', ')
      await useMapStore.getState().applyReading(file)
      return failed ? `A ECU não respondeu por completo: ${failed}. O que estava carregado continua.` : null
    } catch (err) {
      return err instanceof Error ? err.message : 'Não foi possível ler a ECU.'
    } finally {
      set({ progress: null })
    }
  }

  return {
    progress: null,

    async read(tables, groups = []) {
      if (get().progress) return false
      const error = await fetchMap(tables, groups)
      if (error) toastError(error)
      return !error
    },

    async readAndCopy() {
      if (get().progress) return
      const error = await fetchMap(TABLE_IDS, GROUP_IDS)
      if (error) {
        toastError(`${error} A edição não mudou.`)
        return
      }
      await useMapStore.getState().copyToEdit('ecu', TABLE_IDS, GROUP_IDS)
      toastInfo('Mapa lido da ECU e copiado para a edição.')
    },
  }
})
