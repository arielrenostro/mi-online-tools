import { describe, expect, it } from 'vitest'
import { ecuView, type EcuInput } from './ecuView'
import type { BridgeStateName, PairRequestEvent } from './protocol'

const device = { address: 'AA:BB', name: 'Master' }
const base: EcuInput = { link: 'off', bridge: null, pairing: null, pairReply: null, simulating: false }
const open = (state: BridgeStateName, extra: Partial<EcuInput> = {}): EcuInput =>
  ({ ...base, link: 'open', bridge: { type: 'state', version: 1, state, device }, ...extra })
const request: PairRequestEvent = { type: 'pair_request', kind: 'pin', address: 'AA:BB', timeout_ms: 60000 }

const summary = (input: EcuInput) => {
  const { step, exit, leave, devices, pairing, phase, simulator, help } = ecuView(input)
  return { step, exit, leave, devices, pairing: pairing !== null, phase, simulator, help }
}
const nothing = { exit: null, leave: [], devices: false, pairing: false, phase: false, simulator: null, help: false }
const both = ['disconnect', 'forget']

describe('ecuView', () => {
  it.each([
    ['off',          base,                                  { exit: 'connect', simulator: 'offer', help: true }],
    ['bridge',       { ...base, link: 'connecting' },       { exit: 'cancelBridge', simulator: 'offer', help: true }],
    ['replaced',     { ...base, link: 'replaced' },         { exit: 'reconnect', simulator: 'offer' }],
    ['incompatible', { ...base, link: 'incompatible' },     { simulator: 'offer' }],
    ['idle',         open('idle'),                          { devices: true, simulator: 'offer' }],
    ['scanning',     open('scanning'),                      { devices: true }],
    ['connecting',   open('connecting'),                    { exit: 'cancelMaster' }],
    ['pairing',      open('pairing', { pairing: request }), { pairing: true }],
    ['reconnecting', open('reconnecting'),                  { leave: both }],
    ['connected',    open('connected'),                     { leave: both, phase: true }],
  ] as [string, EcuInput, object][])('passo %s', (step, input, expected) => {
    expect(summary(input)).toEqual({ ...nothing, step, ...expected })
  })

  it('oferece cancelar o pareamento enquanto o pedido não chega', () => {
    expect(ecuView(open('pairing'))).toMatchObject({ exit: 'cancelMaster', pairing: null })
  })

  it('no simulador, a saída dele só aparece parado ou conectado, sem o guia', () => {
    const sim = { simulating: true }
    expect(ecuView(open('idle', sim))).toMatchObject({ simulator: 'active', help: false })
    expect(ecuView(open('connected', sim)).simulator).toBe('active')
    for (const state of ['scanning', 'connecting', 'pairing'] as const) {
      expect(ecuView(open(state, sim)).simulator).toBeNull()
    }
  })
})

describe('ecuView no modo Serial', () => {
  const bt: EcuInput = { ...base, mode: 'serial', serialSupported: true }

  it('parado, oferece escolher a Master', () => {
    expect(ecuView(bt)).toMatchObject({ exit: 'choose', chooser: true, pairingHelp: true, help: false })
  })

  it('com uma porta autorizada, oferece conectar ou escolher outra', () => {
    expect(ecuView({ ...bt, remembered: true })).toMatchObject({ exit: 'connect', chooseOther: true })
  })

  it('com a Master em jogo não há escolha de modo; conectado, sem ajuda', () => {
    expect(ecuView({ ...open('connected'), mode: 'serial', serialSupported: true }))
      .toMatchObject({ chooser: false, pairingHelp: false })
    expect(ecuView({ ...open('connecting'), mode: 'serial', serialSupported: true }).chooser).toBe(false)
  })

  it('sem suporte ou no simulador não há escolha', () => {
    expect(ecuView(base).chooser).toBe(false)
    expect(ecuView({ ...base, serialSupported: true, simulating: true }).chooser).toBe(false)
  })
})
