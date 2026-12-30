import { create } from 'zustand'
import type { Orientation } from '@/live/dashboard/model'
import { lsSet } from '@/persistence/localStorage'

export const DASHBOARDS_KEY = 'miot:dashboards'
export const DEFAULT_GRAPH_WINDOW = 30

interface State {
  graphWindowSeconds: number
  /** Id do painel aberto em cada orientação. */
  active: Partial<Record<Orientation, string>>
}
interface Actions {
  setGraphWindowSeconds(seconds: number): void
  setActive(orientation: Orientation, id: string): void
  hydrate(saved: unknown): void
}

const clampWindow = (seconds: number) => Math.min(120, Math.max(10, Math.round(seconds)))

export const useDashboardStore = create<State & Actions>()((set, get) => {
  const persist = () => {
    const { graphWindowSeconds, active } = get()
    lsSet(DASHBOARDS_KEY, { graphWindowSeconds, active })
  }
  return {
    graphWindowSeconds: DEFAULT_GRAPH_WINDOW,
    active: {},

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
    hydrate(saved) {
      const { graphWindowSeconds, active } = (saved ?? {}) as { graphWindowSeconds?: unknown; active?: unknown }
      const entries = active && typeof active === 'object' ? Object.entries(active) : []
      set({
        graphWindowSeconds: typeof graphWindowSeconds === 'number' && Number.isFinite(graphWindowSeconds)
          ? clampWindow(graphWindowSeconds) : DEFAULT_GRAPH_WINDOW,
        active: Object.fromEntries(entries.filter(([key, id]) => (key === 'PORTRAIT' || key === 'LANDSCAPE') && typeof id === 'string')),
      })
    },
  }
})
