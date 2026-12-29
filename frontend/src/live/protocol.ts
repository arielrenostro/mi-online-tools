/** Mensagens do ADR 0001 do mi-wifi-bridge (protocolo WebSocket entre o ESP32 e o app). */

export const PROTOCOL_VERSION = 1
export const BRIDGE_URL = 'wss://192.168.4.1/ws'
export const BRIDGE_HTTPS_CHECK_URL = 'https://192.168.4.1/'
export const BRIDGE_CA_URL = 'http://192.168.4.1/ca.crt'
export const BRIDGE_WIFI_NAME = 'Master Injection WiFi Bridge'
/** Máximo de um quadro binário. */
export const MAX_BINARY_FRAME = 1024
/** Fechamento usado pela ponte quando outro cliente assume. */
export const CLOSE_REPLACED = 4000

export type BridgeStateName = 'idle' | 'scanning' | 'connecting' | 'pairing' | 'connected' | 'reconnecting'
export type PairKind = 'confirm' | 'passkey_display' | 'passkey_entry' | 'pin'

export interface BridgeDevice { address: string; name?: string; rssi?: number }

export interface StateEvent {
  type: 'state'
  version: number
  state: BridgeStateName
  device?: BridgeDevice
  retry_in_ms?: number
}
export interface PairRequestEvent {
  type: 'pair_request'
  kind: PairKind
  address: string
  code?: string
  timeout_ms: number
}
export type BridgeEvent =
  | StateEvent
  | PairRequestEvent
  | ({ type: 'scan_result' } & BridgeDevice)
  | { type: 'scan_done' }
  | { type: 'error'; code: string; message: string }

export type BridgeCommand =
  | { type: 'scan' | 'disconnect' | 'forget' | 'get_state' }
  | { type: 'connect'; address: string }
  | { type: 'pair_reply'; accept: boolean; pin?: string }

const EVENT_TYPES = ['state', 'pair_request', 'scan_result', 'scan_done', 'error']

/** Evento de um quadro de texto, ou `null` se não for reconhecido (tipos novos são ignorados). */
export function parseEvent(text: string): BridgeEvent | null {
  try {
    const value = JSON.parse(text)
    return value && EVENT_TYPES.includes(value.type) ? (value as BridgeEvent) : null
  } catch {
    return null
  }
}
