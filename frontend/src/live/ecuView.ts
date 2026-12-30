import type { BridgeSnapshot } from './bridgeClient'

export type EcuStep =
  | 'off' | 'bridge' | 'replaced' | 'incompatible'
  | 'idle' | 'scanning' | 'connecting' | 'pairing' | 'reconnecting' | 'connected'

/** A saída do passo, oferecida no cartão de estado. */
export type EcuExit = 'connect' | 'reconnect' | 'cancelBridge' | 'cancelMaster'
export type EcuLeave = 'disconnect' | 'forget'
/** O que o usuário respondeu ao pedido de pareamento e a ponte ainda não seguiu adiante. */
export type PairReply = 'accepted' | 'refused'

export interface EcuInput extends Pick<BridgeSnapshot, 'link' | 'bridge' | 'pairing'> {
  pairReply:  PairReply | null
  simulating: boolean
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
  const { bridge, pairing, pairReply, simulating } = input
  const step = stepOf(input)
  const who = bridge?.device?.name || bridge?.device?.address
  const to = (preposition: string) => (who ? ` ${preposition} ${who}` : '')

  const titles: Record<EcuStep, string | null> = {
    off:          'Desconectado',
    bridge:       'Conectando à ponte',
    replaced:     'Outro aparelho assumiu a ponte',
    incompatible: 'Versões incompatíveis',
    idle:         'Nenhuma Master conectada',
    scanning:     'Buscando dispositivos',
    connecting:   `Conectando${to('a')}`,
    pairing:      `Pareando${to('com')}`,
    reconnecting: `Reconectando${to('a')}`,
    connected:    null, // o título segue a conversa com a Master (`statusLabel`)
  }
  const exits: Partial<Record<EcuStep, EcuExit>> = {
    off: 'connect', bridge: 'cancelBridge', replaced: 'reconnect', connecting: 'cancelMaster',
    // Com o pedido na tela, quem desiste é o cartão de pareamento.
    pairing: pairing ? undefined : 'cancelMaster',
  }
  const leave: EcuLeave[] = step === 'connected' || step === 'reconnecting' ? ['disconnect', 'forget'] : []

  return {
    step,
    title: titles[step],
    exit:  exits[step] ?? null,
    leave,
    devices: step === 'idle' || step === 'scanning',
    pairing: step === 'pairing' && pairing ? { request: pairing, reply: pairReply } : null,
    phase:   step === 'connected',
    /** `offer` convida a usar; `active` é a saída enquanto ligado. Somem com um aparelho em jogo. */
    simulator: simulating
      ? (step === 'idle' || step === 'connected' || step === 'off' ? 'active' as const : null)
      : (SIMULATOR_STEPS.includes(step) ? 'offer' as const : null),
    help: !simulating && (step === 'off' || step === 'bridge'),
  }
}
