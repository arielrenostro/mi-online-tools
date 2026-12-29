import { create } from 'zustand'
import { createBridgeClient, INITIAL_SNAPSHOT, type BridgeClient, type BridgeSnapshot } from '@/live/bridgeClient'
import { BRIDGE_URL } from '@/live/protocol'
import { webSocketTransport, type TransportFactory } from '@/live/transport'
import { createScreenWakeLock } from '@/live/wakeLock'

interface LiveState extends BridgeSnapshot {
  simulating: boolean
  wakeLockSupported: boolean
}
interface LiveActions {
  /** Entrada na seção "Ao vivo": é o único lugar que abre a conexão sozinho. */
  enter(): void
  start(): void
  cancel(): void
  startSimulator(): Promise<void>
  stopSimulator(): void
  scan(): void
  connect(address: string): void
  disconnect(): void
  forget(): void
  replyPairing(accept: boolean, pin?: string): void
}

const wakeLock = createScreenWakeLock(
  typeof navigator === 'undefined' ? {} : navigator,
  typeof document === 'undefined' ? { visibilityState: 'hidden', addEventListener: () => {} } : document,
)

// O cliente vive fora do React: a conexão sobrevive à troca de seção.
let client: BridgeClient

export const useLiveStore = create<LiveState & LiveActions>()((set, get) => {
  let unsubscribe = () => {}

  function onSnapshot(snapshot: BridgeSnapshot) {
    if (snapshot.link === 'connecting' || snapshot.link === 'open') void wakeLock.enable()
    else void wakeLock.disable()
    set(snapshot)
  }

  function use(factory: TransportFactory, simulating: boolean) {
    unsubscribe()
    client?.cancel()
    client = createBridgeClient(factory)
    unsubscribe = client.subscribe(onSnapshot)
    onSnapshot(client.getSnapshot())
    set({ simulating })
  }

  const switchToBridge = () => use(webSocketTransport(BRIDGE_URL), false)
  switchToBridge()

  return {
    ...INITIAL_SNAPSHOT,
    simulating: false,
    wakeLockSupported: wakeLock.supported,

    enter() {
      if (get().link === 'off') client.start()
    },
    start:  () => client.start(),
    cancel: () => client.cancel(),
    async startSimulator() {
      // Carregado só quando pedido: o log de demonstração pesa no pacote (entra no precache).
      const { simulatorTransport } = await import('@/live/simulator/simulatorTransport')
      use(simulatorTransport(), true)
      client.start()
    },
    stopSimulator() {
      switchToBridge()
      client.start()
    },
    scan:         () => client.scan(),
    connect:      (address) => client.connect(address),
    disconnect:   () => client.disconnect(),
    forget:       () => client.forget(),
    replyPairing: (accept, pin) => client.replyPairing(accept, pin),
  }
})

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') client.checkNow()
  })
}
