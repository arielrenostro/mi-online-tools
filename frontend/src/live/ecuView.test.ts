import { describe, expect, it } from 'vitest'
import { ecuView, type EcuInput } from './ecuView'
import type { BridgeStateName, PairRequestEvent } from './protocol'

const device = { address: 'AA:BB', name: 'Master' }
const base: EcuInput = { link: 'off', bridge: null, pairing: null, pairReply: null, simulating: false }
const open = (state: BridgeStateName, extra: Partial<EcuInput> = {}): EcuInput =>
  ({ ...base, link: 'open', bridge: { type: 'state', version: 1, state, device }, ...extra })
const request: PairRequestEvent = { type: 'pair_request', kind: 'pin', address: 'AA:BB', timeout_ms: 60000 }

const summary = (input: EcuInput) => {
  const { step, title, exit, leave, devices, pairing, phase, simulator, help } = ecuView(input)
  return { step, title, exit, leave, devices, pairing: pairing !== null, phase, simulator, help }
}
const nothing = { exit: null, leave: [], devices: false, pairing: false, phase: false, simulator: null, help: false }
const both = ['disconnect', 'forget']

describe('ecuView', () => {
  it.each([
    ['off',          base,                                  { title: 'Desconectado', exit: 'connect', simulator: 'offer', help: true }],
    ['bridge',       { ...base, link: 'connecting' },       { title: 'Conectando à ponte', exit: 'cancelBridge', simulator: 'offer', help: true }],
    ['replaced',     { ...base, link: 'replaced' },         { title: 'Outro aparelho assumiu a ponte', exit: 'reconnect', simulator: 'offer' }],
    ['incompatible', { ...base, link: 'incompatible' },     { title: 'Versões incompatíveis', simulator: 'offer' }],
    ['idle',         open('idle'),                          { title: 'Nenhuma Master conectada', devices: true, simulator: 'offer' }],
    ['scanning',     open('scanning'),                      { title: 'Buscando dispositivos', devices: true }],
    ['connecting',   open('connecting'),                    { title: 'Conectando a Master', exit: 'cancelMaster' }],
    ['pairing',      open('pairing', { pairing: request }), { title: 'Pareando com Master', pairing: true }],
    ['reconnecting', open('reconnecting'),                  { title: 'Reconectando a Master', leave: both }],
    ['connected',    open('connected'),                     { title: null, leave: both, phase: true }],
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
