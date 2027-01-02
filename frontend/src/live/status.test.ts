import { describe, expect, it } from 'vitest'
import { IDLE_STATUS, type MasterStatus } from './master/session'
import type { BridgeStateName } from './protocol'
import { connectionState, bytesPerSecond, formatBytes, linkRows, statusLabel } from './status'

const open = (state: BridgeStateName) => ({ link: 'open' as const, bridge: { type: 'state' as const, version: 1, state } })
const streaming: MasterStatus = { phase: 'streaming', noData: false, busy: false, ecu: 'ME7.4.4' }

describe('formatBytes', () => {
  it('escolhe a unidade', () => {
    expect([formatBytes(512), formatBytes(4300), formatBytes(3 * 1024 * 1024)]).toEqual(['512 B', '4.2 KB', '3.0 MB'])
  })
})

describe('bytesPerSecond', () => {
  it('divide o que chegou pelo tempo decorrido', () => {
    expect([bytesPerSecond(1000, 3000, 1000), bytesPerSecond(0, 3001, 2000)]).toEqual([2000, 1501])
  })

  it('não fica negativa quando o total é zerado numa reconexão', () => {
    expect(bytesPerSecond(5000, 0, 1000)).toBe(0)
  })
})

describe('statusLabel', () => {
  it('não há barra com a conexão desligada', () => {
    expect(statusLabel({ link: 'off', bridge: null }, IDLE_STATUS)).toBeNull()
  })

  it('descreve a ponte e a Master', () => {
    expect(statusLabel({ link: 'connecting', bridge: null }, IDLE_STATUS)?.text).toBe('Conectando à ponte')
    expect(statusLabel(open('idle'), IDLE_STATUS)).toEqual({ text: 'Ponte ok · sem Master', tone: 'bridge' })
    expect(statusLabel({ link: 'open', bridge: null }, IDLE_STATUS)?.text).toBe('Conectando à ponte')
    expect(statusLabel(open('reconnecting'), IDLE_STATUS)?.tone).toBe('warn')
    expect(statusLabel(open('connected'), streaming)).toEqual({ text: 'Conectado · ME7.4.4', tone: 'ok' })
    expect(statusLabel(open('connected'), { ...streaming, noData: true })?.text).toBe('Sem dados')
    expect(statusLabel(open('connected'), { ...streaming, phase: 'identifying' })?.text).toBe('Identificando a ECU')
  })
})

describe('connectionState', () => {
  it('resume o estado para o indicador da navegação', () => {
    expect(connectionState(null)).toBe('off')
    expect(connectionState({ text: '', tone: 'busy' })).toBe('busy')
    expect(connectionState({ text: '', tone: 'ok' })).toBe('connected')
    expect(connectionState({ text: '', tone: 'warn' })).toBe('attention')
    expect(connectionState({ text: '', tone: 'bridge' })).toBe('bridge')
  })
})

describe('linkRows', () => {
  const rows = (snapshot: Parameters<typeof linkRows>[0], master = IDLE_STATUS) =>
    linkRows(snapshot, master).map(r => [r.text, r.mark])
  const waiting = ['Aguardando a ponte', 'off']
  const up = ['Conectada', 'connected']
  const named = (state: BridgeStateName) =>
    ({ link: 'open' as const, bridge: { ...open(state).bridge, device: { address: 'AA:BB', name: 'MI' } } })

  it.each([
    ['off', 'Desconectada', 'off'],
    ['connecting', 'Conectando…', 'busy'],
    ['open', 'Conectando…', 'busy'],
    ['replaced', 'Outro aparelho assumiu', 'attention'],
    ['incompatible', 'Versão incompatível', 'attention'],
  ] as const)('sem a ponte (%s), a Master aguarda', (link, text, mark) => {
    expect(rows({ link, bridge: null })).toEqual([[text, mark], waiting])
  })

  it.each([
    ['idle', 'Nenhuma conectada', 'off'],
    ['scanning', 'Buscando dispositivos', 'busy'],
    ['connecting', 'Conectando a MI', 'busy'],
    ['pairing', 'Pareando com MI', 'busy'],
    ['reconnecting', 'Reconectando a MI', 'attention'],
  ] as const)('com a ponte em %s, diz o que acontece com a Master', (state, text, mark) => {
    expect(rows(named(state))).toEqual([up, [text, mark]])
  })

  it.each([
    [streaming, 'Conectado · ME7.4.4', 'connected'],
    [{ ...streaming, noData: true }, 'Sem dados', 'attention'],
    [{ ...streaming, phase: 'identifying' as const }, 'Identificando a ECU', 'busy'],
    [{ ...streaming, phase: 'stopping' as const }, 'Desconectando', 'busy'],
  ])('com a Master no link, segue a conversa com a ECU (%#)', (master, text, mark) => {
    expect(rows(named('connected'), master)).toEqual([up, [text, mark]])
  })
})

describe('linkRows no modo Serial', () => {
  it('diz quando há uma porta autorizada', () => {
    expect(linkRows({ link: 'off', bridge: null, remembered: true }, IDLE_STATUS, 'serial'))
      .toEqual([{ name: 'Master', text: 'Pronta para conectar', mark: 'bridge' }])
  })

  it('mostra só a linha da Master', () => {
    expect(linkRows({ link: 'off', bridge: null }, IDLE_STATUS, 'serial'))
      .toEqual([{ name: 'Master', text: 'Nenhuma conectada', mark: 'off' }])
    expect(linkRows(open('connected'), streaming, 'serial'))
      .toEqual([{ name: 'Master', text: 'Conectado · ME7.4.4', mark: 'connected' }])
  })
})
