import { create } from 'zustand'
import { createDashboard, deleteDashboard, moveDashboard, newId, renameDashboard, saveDashboard, type ActiveIds } from '@/live/dashboard/collection'
import { DEFAULT_DASHBOARDS } from '@/live/dashboard/defaults'
import type { DashboardDoc, Orientation } from '@/live/dashboard/model'
import { sanitizeDashboards } from '@/live/dashboard/sanitize'
import { lsSet } from '@/persistence/localStorage'

export const DASHBOARDS_KEY = 'miot:dashboards'
export const DEFAULT_GRAPH_WINDOW = 30

interface State {
  graphWindowSeconds: number
  /** Id do painel aberto em cada orientação. */
  active: ActiveIds
  /** `null` enquanto o usuário não mudar nada: valem os padrões, que acompanham o app. */
  dashboards: DashboardDoc[] | null
}
interface Actions {
  setGraphWindowSeconds(seconds: number): void
  setActive(orientation: Orientation, id: string): void
  /** Devolve o id do painel novo, que passa a ser o ativo. */
  create(name: string, orientation: Orientation): string
  rename(id: string, name: string): void
  move(id: string, delta: 1 | -1): void
  remove(id: string): void
  /** `false`: não deu para gravar, e o estado não muda. */
  save(doc: DashboardDoc): boolean
  /** Recria um painel padrão: no lugar do de mesmo id ou no fim. `false`: não é padrão ou não gravou. */
  restore(id: string): boolean
  hydrate(saved: unknown): void
}

const clampWindow = (seconds: number) => Math.min(120, Math.max(10, Math.round(seconds)))

export const selectDashboards = (s: State): DashboardDoc[] => s.dashboards ?? DEFAULT_DASHBOARDS

/** O painel é um padrão sem nenhuma mudança. Os dois lados passam pela mesma limpeza para comparar. */
export function isOriginal(doc: DashboardDoc): boolean {
  const original = DEFAULT_DASHBOARDS.find(d => d.id === doc.id)
  const text = (d: DashboardDoc) => JSON.stringify(sanitizeDashboards([d]))
  return !!original && text(doc) === text(original)
}

export const useDashboardStore = create<State & Actions>()((set, get) => {
  const persist = (changes: Partial<State> = {}) => {
    const { graphWindowSeconds, active, dashboards } = { ...get(), ...changes }
    return lsSet(DASHBOARDS_KEY, { graphWindowSeconds, active, ...(dashboards && { dashboards }) })
  }
  /** Grava antes de aplicar: a tela nunca mostra um painel que não ficou gravado. */
  const commit = (changes: Partial<State>) => {
    const written = persist(changes)
    if (written) set(changes)
    return written
  }
  const current = () => selectDashboards(get())
  return {
    graphWindowSeconds: DEFAULT_GRAPH_WINDOW,
    active: {},
    dashboards: null,

    setGraphWindowSeconds(seconds) {
      if (!Number.isFinite(seconds)) return
      set({ graphWindowSeconds: clampWindow(seconds) })
      persist()
    },
    setActive(orientation, id) {
      if (get().active[orientation] === id) return
      set({ active: { ...get().active, [orientation]: id } })
      persist()
    },
    create(name, orientation) {
      const id = newId('painel')
      commit({ dashboards: createDashboard(current(), id, name, orientation), active: { ...get().active, [orientation]: id } })
      return id
    },
    rename(id, name) {
      const next = renameDashboard(current(), id, name)
      if (next !== current()) commit({ dashboards: next })
    },
    move(id, delta) {
      const next = moveDashboard(current(), id, delta)
      if (next !== current()) commit({ dashboards: next })
    },
    remove(id) {
      const { docs, active } = deleteDashboard(current(), get().active, id)
      commit({ dashboards: docs, active })
    },
    save(doc) {
      return commit({ dashboards: saveDashboard(current(), doc) })
    },
    restore(id) {
      const original = DEFAULT_DASHBOARDS.find(d => d.id === id)
      if (!original) return false
      const existing = current().find(d => d.id === id)
      return (!!existing && isOriginal(existing)) || get().save(original)
    },
    hydrate(saved) {
      const { graphWindowSeconds, active, dashboards } = (saved ?? {}) as Record<string, unknown>
      const entries = active && typeof active === 'object' ? Object.entries(active) : []
      set({
        dashboards: sanitizeDashboards(dashboards),
        graphWindowSeconds: typeof graphWindowSeconds === 'number' && Number.isFinite(graphWindowSeconds)
          ? clampWindow(graphWindowSeconds) : DEFAULT_GRAPH_WINDOW,
        active: Object.fromEntries(entries.filter(([key, id]) => (key === 'PORTRAIT' || key === 'LANDSCAPE') && typeof id === 'string')),
      })
    },
  }
})
