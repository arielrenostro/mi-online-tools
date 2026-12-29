import { create } from 'zustand'
import { IDLE_STATUS, type MasterStatus } from '@/live/master/session'
import type { DatalogRow } from '@/types/datalog'

interface TelemetryState extends MasterStatus {
  /** Últimos valores recebidos de cada sinal; `null` antes do primeiro quadro. */
  values: DatalogRow | null
}

/**
 * Separada da `liveStore` para os ~20 quadros por segundo não redesenharem a tela de conexão.
 * Quem escreve é a `liveStore`.
 */
export const useTelemetryStore = create<TelemetryState>()(() => ({ ...IDLE_STATUS, values: null }))
