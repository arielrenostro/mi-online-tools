import type { BridgeSnapshot } from './bridgeClient'
import type { ConnectionMode } from './webSerial'

export type EcuStep =
  | 'off' | 'bridge' | 'replaced' | 'incompatible'
  | 'idle' | 'scanning' | 'connecting' | 'pairing' | 'reconnecting' | 'connected'

/** A saída do passo, oferecida no cartão de estado. */
export type EcuExit = 'connect' | 'choose' | 'reconnect' | 'cancelBridge' | 'cancelMaster'
export type EcuLeave = 'disconnect' | 'forget'
/** O que o usuário respondeu ao pedido de pareamento e a ponte ainda não seguiu adiante. */
export type PairReply = 'accepted' | 'refused'

export interface EcuInput extends Pick<BridgeSnapshot, 'link' | 'bridge' | 'pairing'> {
  pairReply:  PairReply | null
  simulating: boolean
  mode?:       ConnectionMode
  /** O navegador abre portas Bluetooth. */
  serialSupported?: boolean
  remembered?: BridgeSnapshot['remembered']
}

function stepOf({ link, bridge }: EcuInput): EcuStep {
  if (link === 'off') return 'off'
  if (link === 'connecting') return 'bridge'
  if (link !== 'open') return link
  return bridge?.state ?? 'bridge'
}

const SIMULATOR_STEPS: EcuStep[] = ['off', 'bridge', 'replaced', 'incompatible', 'idle']

/** O que a tela ECU mostra em cada estado: um passo por vez, sem ações que não valem nele. */
export function ecuView(input: EcuInput) {
  const { pairing, pairReply, simulating, mode = 'bridge', serialSupported = false, remembered = false } = input
  const serial = mode === 'serial'
  const step = stepOf(input)
  const exits: Partial<Record<EcuStep, EcuExit>> = {
    off: serial && !remembered ? 'choose' : 'connect', bridge: 'cancelBridge', replaced: 'reconnect', connecting: 'cancelMaster',
    // Com o pedido na tela, quem desiste é o cartão de pareamento.
    pairing: pairing ? undefined : 'cancelMaster',
  }
  const leave: EcuLeave[] = step === 'connected' || step === 'reconnecting' ? ['disconnect', 'forget'] : []

  return {
    step,
    exit:  exits[step] ?? null,
    leave,
    devices: step === 'idle' || step === 'scanning',
    pairing: step === 'pairing' && pairing ? { request: pairing, reply: pairReply } : null,
    phase:   step === 'connected',
    /** `offer` convida a usar; `active` é a saída enquanto ligado. Somem com um aparelho em jogo. */
    simulator: simulating
      ? (step === 'idle' || step === 'connected' || step === 'off' ? 'active' as const : null)
      : (SIMULATOR_STEPS.includes(step) ? 'offer' as const : null),
    help: !simulating && !serial && (step === 'off' || step === 'bridge'),
    /** A escolha entre ponte e Serial, só sem aparelho em jogo. */
    chooser: serialSupported && !simulating && SIMULATOR_STEPS.includes(step),
    /** Há porta autorizada: "Conectar" vai nela, e esta é a saída para outra. */
    chooseOther: serial && step === 'off' && remembered,
    pairingHelp: serial && step !== 'connected',
  }
}
