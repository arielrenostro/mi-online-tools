import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createBridgeClient, mergeDevice, OPEN_TIMEOUT_MS, PING_INTERVAL_MS, RETRY_DELAY_MS, SILENCE_TIMEOUT_MS,
} from './bridgeClient'
import type { TransportHandlers } from './transport'

function fakeBridge() {
  const sockets: { h: TransportHandlers; sent: unknown[]; binary: Uint8Array[]; closed: boolean }[] = []
  const client = createBridgeClient((h) => {
    const socket = { h, sent: [] as unknown[], binary: [] as Uint8Array[], closed: false }
    sockets.push(socket)
    return {
      sendText:   (t) => socket.sent.push(JSON.parse(t)),
      sendBinary: (d) => socket.binary.push(d),
      close:      () => { socket.closed = true },
    }
  })
  const last = () => sockets[sockets.length - 1]
  const receive = (event: object) => last().h.onText(JSON.stringify(event))
  const state = (name: string, extra = {}) => receive({ type: 'state', version: 1, state: name, ...extra })
  const open = () => { client.start(); last().h.onOpen(); state('idle') }
  return { client, sockets, last, receive, state, open }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('cliente da ponte', () => {
  it('só fica aberto depois do primeiro state', () => {
    const b = fakeBridge()
    b.client.start()
    b.last().h.onOpen()
    expect(b.client.getSnapshot().link).toBe('connecting')
    b.state('idle')
    expect(b.client.getSnapshot()).toMatchObject({ link: 'open', failed: false })
  })

  it('envia os comandos do ADR', () => {
    const b = fakeBridge()
    b.open()
    b.client.scan()
    b.client.connect('AA:BB:CC:DD:EE:FF')
    b.client.replyPairing(true, '1234')
    b.client.replyPairing(false)
    b.client.disconnect()
    b.client.forget()
    expect(b.last().sent).toEqual([
      { type: 'scan' },
      { type: 'connect', address: 'AA:BB:CC:DD:EE:FF' },
      { type: 'pair_reply', accept: true, pin: '1234' },
      { type: 'pair_reply', accept: false },
      { type: 'disconnect' },
      { type: 'forget' },
    ])
  })

  it('monta a lista de busca e a limpa só quando uma nova busca começa', () => {
    const b = fakeBridge()
    b.open()
    b.state('scanning')
    b.receive({ type: 'scan_result', address: 'A', rssi: -70 })
    b.receive({ type: 'scan_result', address: 'B', name: 'Master', rssi: -40 })
    b.state('scanning') // resposta a get_state no meio da busca
    b.receive({ type: 'scan_done' })
    b.state('idle')
    expect(b.client.getSnapshot().devices.map(d => d.address)).toEqual(['B', 'A'])
    expect(b.client.getSnapshot().searched).toBe(true)
    b.state('scanning')
    expect(b.client.getSnapshot()).toMatchObject({ devices: [], searched: false })
  })

  it('mantém a lista numa falha e a descarta ao conectar', () => {
    const b = fakeBridge()
    b.open()
    b.state('scanning')
    b.receive({ type: 'scan_result', address: 'A' })
    b.receive({ type: 'scan_done' })
    b.state('idle')
    b.state('connecting')
    b.receive({ type: 'error', code: 'connect_failed', message: 'x' })
    b.state('idle')
    expect(b.client.getSnapshot()).toMatchObject({ devices: [{ address: 'A' }], searched: true })
    b.state('connecting')
    b.state('connected')
    b.state('idle') // desconectou
    expect(b.client.getSnapshot()).toMatchObject({ devices: [], searched: false })
  })

  it('mantém o pedido de pareamento em state repetido e o descarta ao sair de pairing', () => {
    const b = fakeBridge()
    b.open()
    b.state('pairing')
    b.receive({ type: 'pair_request', kind: 'pin', address: 'A', timeout_ms: 60000 })
    b.state('pairing')
    expect(b.client.getSnapshot().pairing?.kind).toBe('pin')
    b.state('connecting')
    expect(b.client.getSnapshot().pairing).toBeNull()
  })

  it('guarda o erro até a próxima ação ou até conectar', () => {
    const b = fakeBridge()
    b.open()
    b.receive({ type: 'error', code: 'connect_failed', message: 'x' })
    b.state('idle')
    expect(b.client.getSnapshot().errorCode).toBe('connect_failed')
    b.client.scan()
    expect(b.client.getSnapshot().errorCode).toBeNull()
  })

  it('entrega os bytes como fluxo e divide envios grandes', () => {
    const b = fakeBridge()
    b.open()
    const got: number[] = []
    b.client.onData(d => got.push(...d))
    b.last().h.onBinary(new Uint8Array([1, 2]))
    b.last().h.onBinary(new Uint8Array([3]))
    expect(got).toEqual([1, 2, 3])
    expect(b.client.getSnapshot().bytesReceived).toBe(3)
    b.client.send(new Uint8Array(2500))
    expect(b.last().binary.map(d => d.length)).toEqual([1024, 1024, 452])
  })

  it('reconecta após falha e marca a tentativa que não respondeu', () => {
    const b = fakeBridge()
    b.client.start()
    b.last().h.onClose(1006)
    expect(b.client.getSnapshot()).toMatchObject({ link: 'connecting', failed: true })
    vi.advanceTimersByTime(RETRY_DELAY_MS)
    expect(b.sockets).toHaveLength(2)
  })

  it('abandona uma tentativa que não abre em 5 s e ignora o canal antigo', () => {
    const b = fakeBridge()
    b.client.start()
    const first = b.last()
    vi.advanceTimersByTime(OPEN_TIMEOUT_MS)
    expect(first.closed).toBe(true)
    expect(b.client.getSnapshot().failed).toBe(true)
    first.h.onOpen()
    first.h.onText(JSON.stringify({ type: 'state', version: 1, state: 'idle' }))
    expect(b.client.getSnapshot().link).toBe('connecting')
  })

  it('não reconecta com o código 4000', () => {
    const b = fakeBridge()
    b.open()
    b.last().h.onClose(4000)
    vi.advanceTimersByTime(60000)
    expect(b.client.getSnapshot().link).toBe('replaced')
    expect(b.sockets).toHaveLength(1)
    b.client.start()
    expect(b.sockets).toHaveLength(2)
  })

  it('pergunta o estado periodicamente e derruba o canal mudo', () => {
    const b = fakeBridge()
    b.open()
    vi.advanceTimersByTime(PING_INTERVAL_MS)
    expect(b.last().sent).toEqual([{ type: 'get_state' }])
    b.state('idle')
    vi.advanceTimersByTime(SILENCE_TIMEOUT_MS - 1)
    expect(b.client.getSnapshot().link).toBe('open')
    vi.advanceTimersByTime(1)
    expect(b.client.getSnapshot()).toMatchObject({ link: 'connecting', failed: false, bridge: null })
  })

  it('cancelar para as tentativas sem enviar disconnect', () => {
    const b = fakeBridge()
    b.open()
    b.client.cancel()
    vi.advanceTimersByTime(60000)
    expect(b.client.getSnapshot().link).toBe('off')
    expect(b.sockets).toHaveLength(1)
    expect(b.last().sent).toEqual([])
  })

  it('recusa outra versão do protocolo', () => {
    const b = fakeBridge()
    b.client.start()
    b.last().h.onOpen()
    b.receive({ type: 'state', version: 2, state: 'idle' })
    vi.advanceTimersByTime(60000)
    expect(b.client.getSnapshot().link).toBe('incompatible')
    expect(b.sockets).toHaveLength(1)
  })
})

describe('mergeDevice', () => {
  it('mantém o nome já conhecido quando o repetido vem sem nome', () => {
    const list = mergeDevice(mergeDevice([], { address: 'A', name: 'Master', rssi: -60 }), { address: 'A', rssi: -50 })
    expect(list).toEqual([{ address: 'A', name: 'Master', rssi: -50 }])
  })
})
