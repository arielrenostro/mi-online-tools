import type { DatalogRow } from '@/types/datalog'
import { decodeFrame } from './decodeFrame'
import { createLineSplitter } from './lines'

export const IDENTIFY_TIMEOUT_MS = 5000
export const IDENTIFY_RETRY_MS = 2000
export const STALL_TIMEOUT_MS = 3000
/** Tempo para o `#D00` sair antes de o Bluetooth fechar (o mesmo do app Android para a ECU calar). */
export const STOP_SETTLE_MS = 150

export type MasterPhase = 'idle' | 'identifying' | 'streaming' | 'stopping'

export interface MasterStatus {
  phase: MasterPhase
  /** Nenhum quadro válido há um tempo (ou a ECU não respondeu). */
  noData: boolean
  /** Modelo informado na resposta ao `#D50`. */
  ecu: string | null
}

export const IDLE_STATUS: MasterStatus = { phase: 'idle', noData: false, ecu: null }

interface MasterSessionHandlers {
  send(data: Uint8Array): void
  onFrame(values: DatalogRow): void
  onStatus(status: MasterStatus): void
}

/** Conversa com a Master por cima da ponte: identifica, pede a transmissão e lê os quadros. */
export function createMasterSession(handlers: MasterSessionHandlers) {
  let status = IDLE_STATUS
  let timer: ReturnType<typeof setTimeout> | undefined

  function set(patch: Partial<MasterStatus>) {
    const next = { ...status, ...patch }
    if (next.phase === status.phase && next.noData === status.noData && next.ecu === status.ecu) return
    status = next
    handlers.onStatus(status)
  }

  const command = (text: string) => handlers.send(new TextEncoder().encode(`${text}\n`))

  function after(ms: number, fn: () => void) {
    clearTimeout(timer)
    timer = setTimeout(fn, ms)
  }

  function identify() {
    set({ phase: 'identifying' })
    command('#D50')
    after(IDENTIFY_TIMEOUT_MS, () => {
      set({ noData: true })
      after(IDENTIFY_RETRY_MS, identify)
    })
  }

  function watchStall() {
    after(STALL_TIMEOUT_MS, () => {
      set({ noData: true })
      identify()
    })
  }

  const lines = createLineSplitter(line => {
    if (status.phase === 'idle' || status.phase === 'stopping') return
    if (line.includes('#D50')) {
      if (status.phase !== 'identifying') return
      command('#D01')
      set({ phase: 'streaming', ecu: line.slice(line.indexOf('#D50')).split(';')[1] || null })
      watchStall()
      return
    }
    // Quadros valem também durante a identificação: após uma reconexão a ECU já pode estar transmitindo.
    const values = decodeFrame(line)
    if (!values) return
    handlers.onFrame(values)
    set({ noData: false })
    if (status.phase === 'streaming') watchStall()
  })

  return {
    /** A ponte passou a `connected`. */
    start() {
      lines.reset()
      set(IDLE_STATUS)
      identify()
    },
    /** A ponte saiu de `connected`. */
    end() {
      clearTimeout(timer)
      lines.reset()
      set(IDLE_STATUS)
    },
    /** Pede para a Master parar de transmitir; nada volta a ser enviado até o próximo `start`. */
    halt() {
      if (status.phase === 'idle') return
      clearTimeout(timer)
      set({ phase: 'stopping', noData: false })
      command('#D00')
    },
    feed: (data: Uint8Array) => { if (status.phase !== 'idle') lines.push(data) },
  }
}
