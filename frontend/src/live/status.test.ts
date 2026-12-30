import { describe, expect, it } from 'vitest'
import { IDLE_STATUS, type MasterStatus } from './master/session'
import type { BridgeStateName } from './protocol'
import { connectionState, bytesPerSecond, formatBytes, statusLabel } from './status'

const open = (state: BridgeStateName) => ({ link: 'open' as const, bridge: { type: 'state' as const, version: 1, state } })
const streaming: MasterStatus = { phase: 'streaming', noData: false, ecu: 'ME7.4.4' }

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
    expect(statusLabel(open('idle'), IDLE_STATUS)).toEqual({ text: 'Nenhuma Master conectada', tone: 'idle' })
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
    expect(connectionState({ text: '', tone: 'idle' })).toBe('off')
  })
})
