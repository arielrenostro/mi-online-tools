/**
 * Fala com a Master direto pela porta serial Bluetooth, sem a ponte. Publica o mesmo estado e o
 * mesmo fluxo de bytes do cliente da ponte, então a sessão e as telas não mudam.
 */
import { INITIAL_SNAPSHOT, RETRY_DELAY_MS, SILENCE_TIMEOUT_MS, type BridgeClient, type BridgeSnapshot } from './bridgeClient'
import { PROTOCOL_VERSION, type BridgeStateName } from './protocol'
import { BAUD_RATE, SPP_UUID, type SerialLike, type SerialPortLike } from './webSerial'

export const OPEN_ERROR = 'Não foi possível abrir a Master. Confira se ela está ligada, pareada e livre de outro app.'
export const CHOOSE_ERROR = 'Não foi possível abrir a lista de dispositivos.'
/** Quanto uma escrita pendente pode segurar o fechamento da porta. */
const FLUSH_TIMEOUT_MS = 1000

interface Link {
  reader: ReadableStreamDefaultReader<Uint8Array>
  writer: WritableStreamDefaultWriter<Uint8Array>
  /** Fim da última escrita. */
  written: Promise<unknown>
}

export interface SerialClient extends BridgeClient {
  /** Abre o seletor do navegador; só vale chamado direto de um toque. */
  choose(): Promise<void>
  /** Relê a porta autorizada, depois de mudar o que conta como Master. */
  refresh(): void
}

const isBluetooth = (port: SerialPortLike) => port.getInfo().bluetoothServiceClassId !== undefined

export function createSerialClient(
  serial: SerialLike,
  notify: (message: string) => void,
  /** Aceita qualquer porta COM, não só as Bluetooth. */
  allPorts: () => boolean = () => false,
): SerialClient {
  let snapshot: BridgeSnapshot = INITIAL_SNAPSHOT
  /** Há uma conexão pedida (aberta ou sendo tentada). */
  let running = false
  /** Descarta o que ainda chega de uma tentativa abandonada. */
  let generation = 0
  let port: SerialPortLike | null = null
  let link: Link | null = null
  let opening: Promise<void> | null = null
  /** A porta só reabre depois de terminar de fechar. */
  let closing: Promise<unknown> = Promise.resolve()
  /** A falha desta tentativa já foi avisada. */
  let reported = false
  const listeners = new Set<(s: BridgeSnapshot) => void>()
  const dataListeners = new Set<(data: Uint8Array) => void>()

  let retryTimer:   ReturnType<typeof setTimeout> | undefined
  let silenceTimer: ReturnType<typeof setTimeout> | undefined

  function set(patch: Partial<BridgeSnapshot>) {
    snapshot = { ...snapshot, ...patch }
    listeners.forEach(listener => listener(snapshot))
  }

  function setState(state: BridgeStateName) {
    const retry = state === 'reconnecting' ? { retry_in_ms: RETRY_DELAY_MS } : {}
    set({ link: 'open', bridge: { type: 'state', version: PROTOCOL_VERSION, state, ...retry } })
  }

  const remembered = async () =>
    (await serial.getPorts().catch(() => [])).find(p => allPorts() || isBluetooth(p)) ?? null

  /** Fecha o que estiver aberto (ou abrindo) e abandona a tentativa atual. */
  function release() {
    generation++
    clearTimeout(retryTimer)
    clearTimeout(silenceTimer)
    const current = port
    const open = link
    const pending = opening
    link = null
    opening = null
    if (!current) return
    if (open) {
      closing = (async () => {
        const timeout = new Promise(resolve => setTimeout(resolve, FLUSH_TIMEOUT_MS))
        await Promise.race([open.written, timeout])
        await open.reader.cancel().catch(() => {})
        open.reader.releaseLock()
        open.writer.releaseLock()
        await current.close().catch(() => {})
      })()
    } else if (pending) {
      closing = pending.then(() => current.close()).catch(() => {})
    }
  }

  function lost() {
    release()
    setState('reconnecting')
    const current = generation
    retryTimer = setTimeout(() => { void connect(current) }, RETRY_DELAY_MS)
  }

  function watchSilence() {
    clearTimeout(silenceTimer)
    silenceTimer = setTimeout(lost, SILENCE_TIMEOUT_MS)
  }

  async function connect(current: number) {
    const target = port!
    await closing
    if (current !== generation) return
    let reader: ReadableStreamDefaultReader<Uint8Array>
    try {
      opening = target.open({ baudRate: BAUD_RATE })
      await opening
      if (current !== generation) return // quem abandonou já mandou fechar
      opening = null
      reader = target.readable!.getReader()
      link = { reader, writer: target.writable!.getWriter(), written: Promise.resolve() }
    } catch {
      if (current !== generation) return
      opening = null
      if (!reported) notify(OPEN_ERROR)
      reported = true
      lost()
      return
    }
    reported = false
    setState('connected')
    watchSilence()
    try {
      for (;;) {
        const { value, done } = await reader.read()
        if (current !== generation) return
        if (done) break
        watchSilence()
        set({ bytesReceived: snapshot.bytesReceived + value.length })
        dataListeners.forEach(listener => listener(value))
      }
    } catch {
      if (current !== generation) return
    }
    lost()
  }

  function begin(target: SerialPortLike) {
    release()
    port = target
    running = true
    reported = false
    set({ remembered: true, bytesReceived: 0 })
    setState('connecting')
    void connect(generation)
  }

  /** Volta a parado; a permissão da porta continua. */
  function stop() {
    release()
    running = false
    set({ ...INITIAL_SNAPSHOT, remembered: snapshot.remembered })
  }

  function refresh() {
    void remembered().then(found => set({ remembered: found !== null }))
  }
  refresh()

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    onData(listener) {
      dataListeners.add(listener)
      return () => { dataListeners.delete(listener) }
    },
    start() {
      if (running) return
      running = true
      const current = generation
      void remembered().then(found => {
        if (current !== generation || !running) return
        if (found) return begin(found)
        running = false
        set({ remembered: false })
      })
    },
    async choose() {
      let chosen: SerialPortLike
      try {
        chosen = await serial.requestPort(allPorts() ? {} : { filters: [{ bluetoothServiceClassId: SPP_UUID }] })
      } catch (error) {
        // `NotFoundError` é o usuário fechando o seletor.
        if ((error as Error).name !== 'NotFoundError') notify(CHOOSE_ERROR)
        return
      }
      // Uma Master só fica lembrada.
      const others = (await serial.getPorts()).filter(p => p !== chosen)
      await Promise.all(others.map(p => p.forget?.().catch(() => {})))
      begin(chosen)
    },
    refresh,
    cancel: stop,
    disconnect: stop,
    forget() {
      const target = port
      stop()
      void closing.then(async () => {
        const saved = target ?? await remembered()
        await saved?.forget?.().catch(() => {})
        port = null
        set({ remembered: false })
      })
    },
    checkNow() {
      if (link) watchSilence()
    },
    send(data) {
      if (!link) return
      link.written = link.writer.write(data).catch(() => {})
    },
    // Busca e pareamento são do sistema operacional.
    scan() {},
    connect() {},
    replyPairing() {},
  }
}
