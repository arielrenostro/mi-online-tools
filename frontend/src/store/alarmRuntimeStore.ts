import { create } from 'zustand'
import type { ActiveAlarm } from '@/live/alarms/engine'

interface State {
  /** Disparados e não silenciados, do mais urgente ao menos. */
  active: ActiveAlarm[]
  soundBlocked: boolean
}

/** Só em memória; quem escreve é o controlador dos alarmes. */
export const useAlarmRuntimeStore = create<State>()(() => ({ active: [], soundBlocked: false }))
