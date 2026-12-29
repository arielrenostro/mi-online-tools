import { create } from 'zustand'
import type { Extremes } from '@/live/master/extremes'
import { IDLE_STATUS, type MasterStatus } from '@/live/master/session'
import type { DatalogRow } from '@/types/datalog'

interface TelemetryState extends MasterStatus {
  /** Últimos valores recebidos de cada sinal; `null` antes do primeiro quadro. */
  values: DatalogRow | null
  /** Mínimo e máximo de cada sinal desde o início da leitura; limpos junto com os valores. */
  extremes: Extremes
}

/**
 * Separada da `liveStore` para os ~20 quadros por segundo não redesenharem a tela de conexão.
 * Quem escreve é a `liveStore`.
 */
export const useTelemetryStore = create<TelemetryState>()(() => ({ ...IDLE_STATUS, values: null, extremes: {} }))
