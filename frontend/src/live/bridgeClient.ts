import {
  CLOSE_REPLACED, MAX_BINARY_FRAME, PROTOCOL_VERSION, parseEvent,
  type BridgeCommand, type BridgeDevice, type BridgeEvent, type PairRequestEvent, type StateEvent,
} from './protocol'
import type { Transport, TransportFactory } from './transport'

export const RETRY_DELAY_MS = 2000
export const OPEN_TIMEOUT_MS = 5000
export const PING_INTERVAL_MS = 3000
export const SILENCE_TIMEOUT_MS = 8000

/** `open` só depois do primeiro `state`: um socket aberto e mudo ainda está conectando. */
export type LinkState = 'off' | 'connecting' | 'open' | 'replaced' | 'incompatible'

export interface BridgeSnapshot {
  link:     LinkState
  /** A última tentativa falhou: é quando a ajuda de conexão aparece. */
  failed:   boolean
  bridge:   StateEvent | null
  devices:  BridgeDevice[]
  /** Uma busca terminou desde a última conexão à Master. */
  searched: boolean
  pairing:  PairRequestEvent | null
  errorCode: string | null
  bytesReceived: number
  /** Modo Serial: há uma porta já autorizada. */
  remembered: boolean
}

export const INITIAL_SNAPSHOT: BridgeSnapshot = {
  link: 'off', failed: false, bridge: null, devices: [], searched: false,
  pairing: null, errorCode: null, bytesReceived: 0, remembered: false,
}

/** Um item por endereço, atualizando nome e sinal, do sinal mais forte para o mais fraco. */
export function mergeDevice(devices: BridgeDevice[], found: BridgeDevice): BridgeDevice[] {
  const previous = devices.find(d => d.address === found.address)
  const merged = { ...previous, ...found, name: found.name || previous?.name }
  return [...devices.filter(d => d.address !== found.address), merged]
    .sort((a, b) => (b.rssi ?? -Infinity) - (a.rssi ?? -Infinity))
}

export function createBridgeClient(factory: TransportFactory) {
  let snapshot: BridgeSnapshot = INITIAL_SNAPSHOT
  let transport: Transport | null = null
  /** Descarta eventos de um canal que já foi abandonado. */
  let generation = 0
  const listeners = new Set<(s: BridgeSnapshot) => void>()
  const dataListeners = new Set<(data: Uint8Array) => void>()

  let retryTimer:   ReturnType<typeof setTimeout>  | undefined
  let openTimer:    ReturnType<typeof setTimeout>  | undefined
  let silenceTimer: ReturnType<typeof setTimeout>  | undefined
  let pingTimer:    ReturnType<typeof setInterval> | undefined

  function set(patch: Partial<BridgeSnapshot>) {
    snapshot = { ...snapshot, ...patch }
    listeners.forEach(listener => listener(snapshot))
  }

  function drop() {
    generation++
    clearTimeout(retryTimer)
    clearTimeout(openTimer)
    clearTimeout(silenceTimer)
    clearInterval(pingTimer)
    transport?.close()
    transport = null
  }

  function lost(code: number) {
    const answered = snapshot.bridge !== null
    drop()
    const cleared = { bridge: null, pairing: null }
    if (code === CLOSE_REPLACED) {
      set({ ...cleared, link: 'replaced', failed: false })
      return
    }
    set({ ...cleared, link: 'connecting', failed: !answered })
    retryTimer = setTimeout(open, RETRY_DELAY_MS)
  }

  function watchSilence() {
    clearTimeout(silenceTimer)
    silenceTimer = setTimeout(() => lost(0), SILENCE_TIMEOUT_MS)
  }

  function command(message: BridgeCommand) {
    transport?.sendText(JSON.stringify(message))
  }

  function open() {
    drop()
    const current = generation
    const guard = <A extends unknown[]>(fn: (...args: A) => void) =>
      (...args: A) => { if (current === generation) fn(...args) }

    openTimer = setTimeout(() => lost(0), OPEN_TIMEOUT_MS)
    transport = factory({
      onOpen: guard(() => {
        clearTimeout(openTimer)
        watchSilence()
        pingTimer = setInterval(() => command({ type: 'get_state' }), PING_INTERVAL_MS)
      }),
      onText: guard((text: string) => {
        watchSilence()
        const event = parseEvent(text)
        if (event) handle(event)
      }),
      onBinary: guard((data: Uint8Array) => {
        watchSilence()
        set({ bytesReceived: snapshot.bytesReceived + data.length })
        dataListeners.forEach(listener => listener(data))
      }),
      onClose: guard((code: number) => lost(code)),
    })
  }

  // `get_state` periódico reenvia `state` e `pair_request`: tratar os dois precisa ser idempotente.
  function handle(event: BridgeEvent) {
    switch (event.type) {
      case 'state': {
        if (event.version !== PROTOCOL_VERSION) {
          drop()
          set({ link: 'incompatible', bridge: null, pairing: null, failed: false })
          return
        }
        const changed = snapshot.bridge?.state !== event.state
        const patch: Partial<BridgeSnapshot> = { link: 'open', failed: false, bridge: event }
        if (event.state !== 'pairing') patch.pairing = null
        if (changed && event.state === 'scanning')   Object.assign(patch, { devices: [], searched: false })
        if (changed && event.state === 'connecting') patch.bytesReceived = 0
        // A lista serve para escolher: conectado, ela envelhece e é descartada.
        if (changed && event.state === 'connected')  Object.assign(patch, { errorCode: null, devices: [], searched: false })
        set(patch)
        return
      }
      case 'scan_result': {
        const { type: _type, ...device } = event
        set({ devices: mergeDevice(snapshot.devices, device) })
        return
      }
      case 'scan_done':    set({ searched: true }); return
      case 'pair_request': set({ pairing: event }); return
      case 'error':        set({ errorCode: event.code }); return
    }
  }

  function userCommand(message: BridgeCommand) {
    set({ errorCode: null })
    command(message)
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener: (s: BridgeSnapshot) => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    /** Bytes do dispositivo, como fluxo: a divisão em quadros não tem significado. */
    onData(listener: (data: Uint8Array) => void) {
      dataListeners.add(listener)
      return () => { dataListeners.delete(listener) }
    },
    start() {
      if (snapshot.link === 'connecting' || snapshot.link === 'open') return
      set({ ...INITIAL_SNAPSHOT, link: 'connecting' })
      open()
    },
    /** Para as tentativas e fecha o canal. Não envia `disconnect`: o ESP32 segue ligado à Master. */
    cancel() {
      drop()
      set(INITIAL_SNAPSHOT)
    },
    /** A página voltou a ficar visível: pergunta já e reinicia a contagem do silêncio. */
    checkNow() {
      if (snapshot.link !== 'open') return
      watchSilence()
      command({ type: 'get_state' })
    },
    scan:       () => userCommand({ type: 'scan' }),
    connect:    (address: string) => userCommand({ type: 'connect', address }),
    disconnect: () => userCommand({ type: 'disconnect' }),
    forget:     () => userCommand({ type: 'forget' }),
    replyPairing: (accept: boolean, pin?: string) =>
      userCommand({ type: 'pair_reply', accept, ...(pin !== undefined && { pin }) }),
    send(data: Uint8Array) {
      for (let i = 0; i < data.length; i += MAX_BINARY_FRAME) {
        transport?.sendBinary(data.subarray(i, i + MAX_BINARY_FRAME))
      }
    },
  }
}

export type BridgeClient = ReturnType<typeof createBridgeClient>
