import { create } from 'zustand'
import { createBridgeClient, INITIAL_SNAPSHOT, type BridgeClient, type BridgeSnapshot } from '@/live/bridgeClient'
import { now } from '@/live/dashboard/clock'
import { liveFeed } from '@/live/dashboard/liveFeed'
import type { PairReply } from '@/live/ecuView'
import type { EnginePhase } from '@/live/master/phase'
import { createMasterSession, STOP_SETTLE_MS } from '@/live/master/session'
import { readMap, type Progress } from '@/live/master/readMap'
import { saveMemory, writeMap, type WriteRequest, type WriteResult } from '@/live/master/writeMap'
import type { ParsedMapFile, SettingsGroupId, TableId } from '@/types/map'
import { writeSettings, type SettingsWriteResult } from '@/live/master/writeSettings'
import type { EditSettings } from '@/utils/mapSettings'
import { BRIDGE_URL, type PairRequestEvent } from '@/live/protocol'
import { webSocketTransport, type TransportFactory } from '@/live/transport'
import { createSerialClient, type SerialClient } from '@/live/serialClient'
import { webSerial, type ConnectionMode } from '@/live/webSerial'
import { createScreenWakeLock } from '@/live/wakeLock'
import { lsClear, lsGet, lsSet } from '@/persistence/localStorage'
import { useRecordingStore } from '@/store/recordingStore'
import { useTelemetryStore } from '@/store/telemetryStore'
import { toastError } from '@/store/toastStore'

interface LiveState extends BridgeSnapshot {
  simulating: boolean
  /** Como o cliente atual alcança a Master; o simulador sempre imita a ponte. */
  mode: ConnectionMode
  /** No Bluetooth, oferece e lembra qualquer porta COM. */
  allPorts: boolean
  /** O usuário cancelou as tentativas: entrar de novo numa tela não as recomeça. */
  cancelled: boolean
  wakeLockSupported: boolean
  pairReply: PairReply | null
  /** Um comando de malha lambda espera a vez ou o eco. */
  lambdaSending: boolean
}
interface LiveActions {
  /** Entrada na tela ECU ou nos Painéis: só elas abrem a conexão sozinhas. */
  enter(): void
  start(): void
  cancel(): void
  /** Escolha salva entre a ponte e a porta serial. */
  setMode(mode: ConnectionMode): void
  setAllPorts(allPorts: boolean): void
  /** Abre o seletor de dispositivos do navegador (modo Serial). */
  chooseMaster(): void
  /** `connected` pula busca e pareamento. */
  startSimulator(options?: { connected?: boolean }): Promise<void>
  /** Na carga do app: religa, já conectado, o simulador que ficou habilitado. */
  restoreSimulator(): Promise<void>
  stopSimulator(): void
  scan(): void
  connect(address: string): void
  disconnect(): void
  forget(): void
  replyPairing(accept: boolean, pin?: string): void
  readPhase(): void
  readMap(tables: TableId[], onProgress: Progress, groups?: SettingsGroupId[]): Promise<ParsedMapFile>
  writeSettings(edit: EditSettings, onProgress: Progress): Promise<SettingsWriteResult>
  writeMap(request: WriteRequest, onProgress: Progress): Promise<WriteResult>
  saveMemory(): Promise<boolean>
  invertPhase(target: EnginePhase): void
  /** `false` sem o eco da ECU. O app não guarda o estado da malha. */
  setLambdaLoop(open: boolean): Promise<boolean>
}

export const SIMULATOR_KEY = 'miot:simulator'
export const CONNECTION_KEY = 'miot:connection'
/** A ponte já respondeu alguma vez neste aparelho: só então o app a procura sozinho. */
export const BRIDGE_USED_KEY = 'miot:bridge-used'
export const ALL_PORTS_KEY = 'miot:all-ports'
const savedAllPorts = () => lsGet<unknown>(ALL_PORTS_KEY) === true
const savedMode = (): ConnectionMode =>
  lsGet<unknown>(CONNECTION_KEY) === 'serial' && webSerial() ? 'serial' : 'bridge'
const simulatorEnabled = () => lsGet<{ enabled?: unknown }>(SIMULATOR_KEY)?.enabled === true

const wakeLock = createScreenWakeLock(
  typeof navigator === 'undefined' ? {} : navigator,
  typeof document === 'undefined' ? { visibilityState: 'hidden', addEventListener: () => {} } : document,
)

// O cliente vive fora do React: a conexão sobrevive à troca de seção.
let client: BridgeClient

const master = createMasterSession({
  send:     data => client.send(data),
  onFrame:  (frame, line) => {
    useTelemetryStore.setState(t => ({ values: { ...t.values, ...frame } }))
    // Durante o handshake os widgets não mostram nada.
    if (useTelemetryStore.getState().phase !== 'streaming') return
    liveFeed.push(frame, now())
    useRecordingStore.getState().onFrame(line, useLiveStore.getState().simulating)
  },
  onStatus: status => {
    useTelemetryStore.setState(status)
    if (status.phase !== 'streaming') liveFeed.clear()
    if (status.phase !== 'streaming' || status.noData) useRecordingStore.getState().onGap()
  },
  onPhase:  engine => useTelemetryStore.setState({ engine }),
})

export const useLiveStore = create<LiveState & LiveActions>()((set, get) => {
  let unsubscribe = () => {}
  let connected = false
  /** A recusa foi do usuário: o `pairing_rejected` que volta não é um erro a mostrar. */
  let refused = false
  /** O cliente atual, quando é o do modo Serial. */
  let serialClient: SerialClient | null = null
  /** Descarta um simulador que ainda carregava quando veio outro pedido. */
  let simulatorRequest = 0

  /** Habilitado e ainda carregando: a ponte real não pode abrir nesse intervalo. */
  const awaitingSimulator = () => !get().simulating && simulatorEnabled()

  const requestKey = (r: PairRequestEvent | null) => r && `${r.kind}-${r.address}-${r.code ?? ''}`

  function followMaster(snapshot: BridgeSnapshot) {
    const now = snapshot.link === 'open' && snapshot.bridge?.state === 'connected'
    if (now === connected) return
    connected = now
    if (now) master.start()
    else master.end()
  }

  // Os valores só somem por vontade do usuário: numa queda, os últimos continuam na tela.
  const clearValues = () => {
    useTelemetryStore.setState({ values: null })
    liveFeed.clear()
  }

  /** Com a Master conectada, manda parar a transmissão antes de a ponte soltar o Bluetooth. */
  function leaveMaster(leave: () => void) {
    useRecordingStore.getState().onVoluntaryEnd()
    clearValues()
    if (!connected) return leave()
    master.halt()
    setTimeout(leave, STOP_SETTLE_MS)
  }

  function onSnapshot(snapshot: BridgeSnapshot) {
    if (snapshot.link === 'open' && get().link !== 'open' && get().mode === 'bridge' && !get().simulating) {
      lsSet(BRIDGE_USED_KEY, true)
    }
    if (snapshot.link === 'connecting' || snapshot.link === 'open') void wakeLock.enable()
    else void wakeLock.disable()
    // O pedido é reenviado a cada `get_state`: só um pedido diferente (ou outro estado) pede resposta de novo.
    const answered = snapshot.bridge?.state === 'pairing' && requestKey(snapshot.pairing) === requestKey(get()?.pairing ?? null)
    set({
      ...snapshot,
      errorCode: refused && snapshot.errorCode === 'pairing_rejected' ? null : snapshot.errorCode,
      pairReply: answered ? get()?.pairReply ?? null : null,
    })
    followMaster(snapshot)
  }

  function use(next: BridgeClient, simulating: boolean, mode: ConnectionMode = 'bridge') {
    useRecordingStore.getState().onVoluntaryEnd()
    unsubscribe()
    client?.cancel()
    client = next
    serialClient = null
    const offSnapshot = client.subscribe(onSnapshot)
    const offData = client.onData(master.feed)
    unsubscribe = () => { offSnapshot(); offData() }
    clearValues()
    refused = false
    set({ simulating, mode })
    onSnapshot(client.getSnapshot())
  }

  function switchToSaved() {
    const serial = webSerial()
    if (serial && savedMode() === 'serial') {
      const next = createSerialClient(serial, toastError, savedAllPorts)
      use(next, false, 'serial')
      serialClient = next
    } else {
      use(createBridgeClient(webSocketTransport(BRIDGE_URL)), false)
    }
  }
  switchToSaved()

  return {
    ...INITIAL_SNAPSHOT,
    simulating: false,
    mode: savedMode(),
    allPorts: savedAllPorts(),
    cancelled: false,
    pairReply: null,
    lambdaSending: false,
    wakeLockSupported: wakeLock.supported,

    enter() {
      // Quem nunca usou a ponte pede a primeira conexão em "Conectar".
      if (get().mode === 'bridge' && lsGet<unknown>(BRIDGE_USED_KEY) !== true) return
      if (get().link === 'off' && !get().cancelled && !awaitingSimulator()) client.start()
    },
    start() {
      if (awaitingSimulator()) return
      useRecordingStore.getState().allowAuto()
      set({ cancelled: false })
      client.start()
    },
    cancel() {
      useRecordingStore.getState().onVoluntaryEnd()
      set({ cancelled: true })
      client.cancel()
    },
    async startSimulator({ connected = false } = {}) {
      const request = ++simulatorRequest
      lsSet(SIMULATOR_KEY, { enabled: true })
      let simulator
      try {
        // Carregado só quando pedido: o log de demonstração pesa no pacote (entra no precache).
        simulator = await import('@/live/simulator/simulatorTransport')
      } catch {
        // Sem o módulo, a preferência deixaria a conexão real bloqueada.
        if (request === simulatorRequest) lsClear(SIMULATOR_KEY)
        return
      }
      if (request !== simulatorRequest) return
      use(createBridgeClient(simulator.simulatorTransport(undefined, { connected })), true)
      set({ cancelled: false })
      client.start()
    },
    async restoreSimulator() {
      if (!get().simulating && simulatorEnabled()) await get().startSimulator({ connected: true })
    },
    setMode(mode) {
      if (get().simulating || mode === get().mode) return
      lsSet(CONNECTION_KEY, mode)
      // No Serial, só a abertura do app conecta sozinha: depois de trocar, é em "Conectar".
      set({ cancelled: mode === 'serial' })
      switchToSaved()
      get().enter()
    },
    setAllPorts(allPorts) {
      lsSet(ALL_PORTS_KEY, allPorts)
      set({ allPorts })
      serialClient?.refresh()
    },
    chooseMaster() {
      if (!serialClient) return
      useRecordingStore.getState().allowAuto()
      set({ cancelled: false })
      void serialClient.choose()
    },
    // Sem tentar a ponte real: quem sai do simulador fica desconectado até pedir (ou entrar de novo numa tela).
    stopSimulator() {
      simulatorRequest++
      lsClear(SIMULATOR_KEY)
      switchToSaved()
      set({ cancelled: get().mode === 'serial' })
    },
    scan:         () => { refused = false; client.scan() },
    connect:      (address) => {
      refused = false
      useRecordingStore.getState().allowAuto()
      client.connect(address)
    },
    // No Bluetooth quem reconecta é o app: sair à vontade vale como cancelar.
    disconnect() {
      if (get().mode === 'serial') set({ cancelled: true })
      leaveMaster(() => client.disconnect())
    },
    forget() {
      if (get().mode === 'serial') set({ cancelled: true })
      leaveMaster(() => client.forget())
    },
    replyPairing(accept, pin) {
      refused = !accept
      client.replyPairing(accept, pin)
      set({ pairReply: accept ? 'accepted' : 'refused' })
    },
    readPhase:    () => master.readPhase(),
    readMap: (tables, onProgress, groups) => master.exchange(ask => readMap(ask, tables, onProgress, groups)),
    writeSettings: (edit, onProgress) => master.exchange(ask => writeSettings(ask, edit, onProgress)),
    writeMap: (request, onProgress) => master.exchange(ask => writeMap(ask, request, onProgress)),
    saveMemory: () => master.exchange(saveMemory),
    invertPhase:  (target) => master.invertPhase(target),
    async setLambdaLoop(open) {
      set({ lambdaSending: true })
      try {
        return await master.exchange(async ask => await ask(open ? '#D06' : '#D05') !== null)
      } finally {
        set({ lambdaSending: false })
      }
    },
  }
})

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') client.checkNow()
  })
}
