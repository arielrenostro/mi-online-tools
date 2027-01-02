import { create } from 'zustand'
import { fitsEcu, WRITE_SIZE } from '@/live/master/writeMap'
import { TABLE_NAMES } from '@/utils/mapImport'
import type { TableId } from '@/types/map'
import { useLiveStore } from './liveStore'
import { editTables, useMapStore } from './mapStore'
import { toastError, toastInfo } from './toastStore'

interface EcuWriteState {
  /** `null` = nada em curso. */
  progress: { done: number; total: number } | null
  saving: boolean
  /** Grava os eixos e as tabelas em edição na RAM da ECU. */
  write(tables: TableId[]): Promise<void>
  /** `#D04`: salva a RAM na memória da ECU. */
  save(): Promise<void>
}

export const useEcuWriteStore = create<EcuWriteState>()((set, get) => ({
  progress: null,
  saving: false,

  async write(ids) {
    if (get().progress || get().saving) return
    const state = useMapStore.getState()
    const edit = editTables(state)
    const tables = Object.fromEntries(ids.filter(id => edit[id]).map(id => [id, edit[id]!]))
    if (!state.axes || Object.keys(tables).length === 0) return
    if (!fitsEcu(state.axes)) {
      toastError(`A ECU só aceita mapas de ${WRITE_SIZE} × ${WRITE_SIZE} pontos. Nada foi gravado.`)
      return
    }
    set({ progress: { done: 0, total: 2 + Object.keys(tables).length * WRITE_SIZE } })
    try {
      const result = await useLiveStore.getState().writeMap(
        { axes: state.axes, tables }, (done, total) => set({ progress: { done, total } }))
      if (!result.axes) {
        toastError(`A ECU não confirmou os eixos (${result.failed.join(', ')}). Nenhuma tabela foi enviada.`)
        return
      }
      await useMapStore.getState().applyWritten(state.axes, result.rows)
      if (result.failed.length > 0) {
        toastError(`A ECU não confirmou: ${result.failed.join(', ')}. As outras linhas foram gravadas.`)
      } else {
        const names = (Object.keys(tables) as TableId[]).map(id => TABLE_NAMES[id]).join(', ')
        toastInfo(`${names} e eixos gravados na RAM da ECU. Ainda não salvos na memória.`)
      }
    } catch (err) {
      toastError(`A gravação não terminou. ${err instanceof Error ? err.message : ''}`.trim())
    } finally {
      set({ progress: null })
    }
  },

  async save() {
    if (get().progress || get().saving) return
    set({ saving: true })
    try {
      if (await useLiveStore.getState().saveMemory()) toastInfo('Memória da ECU salva.')
      else toastError('A ECU não confirmou o salvamento na memória.')
    } catch (err) {
      toastError(`O salvamento não foi confirmado. ${err instanceof Error ? err.message : ''}`.trim())
    } finally {
      set({ saving: false })
    }
  },
}))
