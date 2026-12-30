import type { BridgeSnapshot } from './bridgeClient'
import type { MasterStatus } from './master/session'

export type StatusTone = 'ok' | 'busy' | 'warn' | 'idle'
export interface StatusLabel { text: string; tone: StatusTone }

const busy = (text: string): StatusLabel => ({ text, tone: 'busy' })
const warn = (text: string): StatusLabel => ({ text, tone: 'warn' })

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/** Bytes por segundo entre duas leituras do total; 0 quando o total recomeça numa reconexão. */
export function bytesPerSecond(previous: number, current: number, elapsedMs: number): number {
  return Math.max(0, Math.round((current - previous) * 1000 / elapsedMs))
}

/** Texto do estado da conexão; `null` quando ela não está ativa. */
export function statusLabel(bridge: Pick<BridgeSnapshot, 'link' | 'bridge'>, master: MasterStatus): StatusLabel | null {
  switch (bridge.link) {
    case 'off':          return null
    case 'connecting':   return busy('Conectando à ponte')
    case 'replaced':     return warn('Outro aparelho assumiu a ponte')
    case 'incompatible': return warn('Ponte incompatível')
  }
  switch (bridge.bridge?.state) {
    case 'scanning':     return busy('Buscando dispositivos')
    case 'connecting':   return busy('Conectando à Master')
    case 'pairing':      return busy('Pareando')
    case 'reconnecting': return warn('Reconectando à Master')
    case 'connected':    break
    default:             return { text: 'Nenhuma Master conectada', tone: 'idle' }
  }
  if (master.phase === 'stopping') return busy('Desconectando')
  if (master.noData) return warn('Sem dados')
  if (master.phase !== 'streaming') return busy('Identificando a ECU')
  return { text: master.ecu ? `Conectado · ${master.ecu}` : 'Conectado', tone: 'ok' }
}

export type ConnectionState = 'off' | 'busy' | 'connected' | 'attention'

const STATE: Record<StatusTone, ConnectionState> = { ok: 'connected', busy: 'busy', warn: 'attention', idle: 'off' }

/** Estado da conexão para o indicador da navegação; `off` = sem marca (nunca iniciada, cancelada ou sem Master). */
export function connectionState(label: StatusLabel | null): ConnectionState {
  return label ? STATE[label.tone] : 'off'
}
