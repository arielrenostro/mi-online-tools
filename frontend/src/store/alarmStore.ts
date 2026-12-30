import { create } from 'zustand'
import { DEFAULT_ALARMS } from '@/live/alarms/defaults'
import type { AlarmDef } from '@/live/alarms/model'
import { sanitizeAlarms } from '@/live/alarms/sanitize'
import { lsSet } from '@/persistence/localStorage'

export const ALARMS_KEY = 'miot:alarms'
export const DEFAULT_SILENCE = 30

interface State {
  /** Na ordem de criação. */
  alarms: AlarmDef[]
  silenceSeconds: number
}
interface Actions {
  /** Troca o de mesmo id ou acrescenta. `false`: não gravou, e o estado não muda. */
  save(alarm: AlarmDef): boolean
  remove(id: string): boolean
  setEnabled(id: string, enabled: boolean): boolean
  setSilenceSeconds(seconds: number): void
  hydrate(saved: unknown): void
}

const clampSilence = (seconds: number) => Math.min(600, Math.max(5, Math.round(seconds)))

export const useAlarmStore = create<State & Actions>()((set, get) => {
  /** Grava antes de aplicar: a tela nunca mostra um alarme que não ficou gravado. */
  const commit = (changes: Partial<State>) => {
    const { alarms, silenceSeconds } = { ...get(), ...changes }
    const written = lsSet(ALARMS_KEY, { alarms, silenceSeconds, seeded: true })
    if (written) set(changes)
    return written
  }
  return {
    alarms: DEFAULT_ALARMS,
    silenceSeconds: DEFAULT_SILENCE,

    save(alarm) {
      const { alarms } = get()
      return commit({
        alarms: alarms.some(a => a.id === alarm.id) ? alarms.map(a => (a.id === alarm.id ? alarm : a)) : [...alarms, alarm],
      })
    },
    remove: id => commit({ alarms: get().alarms.filter(a => a.id !== id) }),
    setEnabled: (id, enabled) => commit({ alarms: get().alarms.map(a => (a.id === id ? { ...a, enabled } : a)) }),
    setSilenceSeconds(seconds) {
      if (Number.isFinite(seconds)) commit({ silenceSeconds: clampSilence(seconds) })
    },
    hydrate(saved) {
      const { alarms, silenceSeconds, seeded } = (saved ?? {}) as Record<string, unknown>
      const own = sanitizeAlarms(alarms)
      set({
        // Gravado antes de existirem os padrões: eles entram uma vez, sem tirar o que o usuário criou.
        alarms: seeded === true ? own : [...DEFAULT_ALARMS, ...own],
        silenceSeconds: typeof silenceSeconds === 'number' && Number.isFinite(silenceSeconds)
          ? clampSilence(silenceSeconds) : DEFAULT_SILENCE,
      })
    },
  }
})
