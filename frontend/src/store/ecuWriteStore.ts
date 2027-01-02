import { create } from 'zustand'
import { fitsEcu, WRITE_SIZE } from '@/live/master/writeMap'
import { settingsSteps, type SettingsWriteResult } from '@/live/master/writeSettings'
import { GROUP_IDS, GROUP_LINES, GROUP_NAMES, invalidGroups, valuesFromLines, type EditSettings } from '@/utils/mapSettings'
import { TABLE_NAMES } from '@/utils/mapImport'
import type { SettingsGroupId, TableId } from '@/types/map'
import { useLiveStore } from './liveStore'
import { editTables, useMapStore } from './mapStore'
import { toastError, toastInfo } from './toastStore'

interface EcuWriteState {
  /** `null` = nada em curso. */
  progress: { done: number; total: number } | null
  saving: boolean
  /** Grava na RAM da ECU os eixos e as tabelas em edição, e os ajustes dados. */
  write(tables: TableId[], groups?: SettingsGroupId[]): Promise<void>
  /** `#D04`: salva a RAM na memória da ECU. */
  save(): Promise<void>
}

/** Os ajustes confirmados viram a referência ECU. */
async function applySettings(result: SettingsWriteResult) {
  if (Object.keys(result.lines).length === 0) return
  // Um grupo cujas linhas não voltaram todas fica como estava na referência.
  const lines = { ...useMapStore.getState().ecuSettings?.lines, ...result.lines }
  const values: EditSettings = {}
  for (const group of GROUP_IDS) {
    if (GROUP_LINES[group].some(code => result.failed.includes(code))) continue
    const found = valuesFromLines(group, lines)
    if (found) values[group] = found
  }
  await useMapStore.getState().applyWrittenSettings(result.lines, values)
}

export const useEcuWriteStore = create<EcuWriteState>()((set, get) => ({
  progress: null,
  saving: false,

  async write(ids, groups = []) {
    if (get().progress || get().saving) return
    const state = useMapStore.getState()
    const edit = editTables(state)
    const tables = Object.fromEntries(ids.filter(id => edit[id]).map(id => [id, edit[id]!]))
    const settings: EditSettings = Object.fromEntries(
      groups.filter(g => state.editSettings[g]).map(g => [g, state.editSettings[g]!]))
    const hasTables = !!state.axes && Object.keys(tables).length > 0
    const hasSettings = Object.keys(settings).length > 0
    if (!hasTables && !hasSettings) return
    const invalid = invalidGroups(settings)
    if (invalid.length > 0) {
      toastError(`Há campos inválidos em ${invalid.map(g => GROUP_NAMES[g]).join(', ')}. Nada foi gravado.`)
      return
    }
    if (hasTables && !fitsEcu(state.axes!)) {
      toastError(`A ECU só aceita mapas de ${WRITE_SIZE} × ${WRITE_SIZE} pontos. Nada foi gravado.`)
      return
    }
    const onProgress = (done: number, total: number) => set({ progress: { done, total } })
    set({ progress: { done: 0, total: (hasTables ? 2 + Object.keys(tables).length * WRITE_SIZE : 0) + settingsSteps(settings) } })
    const names = [
      ...(hasTables ? (Object.keys(tables) as TableId[]).map(id => TABLE_NAMES[id]) : []),
      ...groups.filter(g => settings[g]).map(g => GROUP_NAMES[g]),
    ].join(', ')
    try {
      const live = useLiveStore.getState()
      const failed: string[] = []
      if (hasTables) {
        const result = await live.writeMap({ axes: state.axes!, tables, settings }, onProgress)
        if (!result.axes) {
          toastError(`A ECU não confirmou os eixos (${result.failed.join(', ')}). Nenhuma tabela foi enviada.`)
          return
        }
        await useMapStore.getState().applyWritten(state.axes!, result.rows)
        if (result.settings) await applySettings(result.settings)
        failed.push(...result.failed, ...(result.settings?.failed ?? []))
      } else {
        const result = await live.writeSettings(settings, onProgress)
        await applySettings(result)
        failed.push(...result.failed)
      }
      if (failed.length > 0) {
        toastError(`A ECU não confirmou: ${failed.join(', ')}. As outras linhas foram gravadas.`)
      } else {
        const what = hasTables ? `${names} e eixos` : `Ajustes de ${names}`
        toastInfo(`${what} gravados na RAM da ECU. Ainda não salvos na memória.`)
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
