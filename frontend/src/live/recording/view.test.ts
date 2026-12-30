import { describe, expect, it } from 'vitest'
import { formatElapsed, formatSize, recordingView } from './view'

const base = { state: 'idle', ready: true, auto: false, error: null } as const

describe('recordingView', () => {
  it('oferece as ações de cada estado', () => {
    expect(recordingView(base)).toEqual({ actions: ['start'], message: null })
    expect(recordingView({ ...base, state: 'recording' }).actions).toEqual(['pause', 'stop'])
    expect(recordingView({ ...base, state: 'paused', ready: false }).actions).toEqual(['resume', 'stop'])
  })

  it('sem ECU, explica o que falta', () => {
    expect(recordingView({ ...base, ready: false })).toEqual({ actions: [], message: 'Conecte na ECU para gravar.' })
    expect(recordingView({ ...base, ready: false, auto: true }).message)
      .toBe('A gravação começa sozinha quando a ECU conectar.')
  })

  it('avisa quando a escrita está presa, mantendo os controles', () => {
    expect(recordingView({ ...base, state: 'recording', error: 'stuck' })).toEqual({
      actions: ['pause', 'stop'],
      message: 'A gravação não está sendo salva: feche outras abas ou janelas do app.',
    })
  })

  it('avisa da falha ao salvar', () => {
    const view = recordingView({ ...base, error: 'save' })
    expect(view.message).toBe('Não foi possível salvar a gravação: verifique o espaço do aparelho.')
    expect(view.actions).toEqual(['start'])
  })
})

describe('formatos', () => {
  it('tempo decorrido', () => {
    expect(formatElapsed(0)).toBe('00:00')
    expect(formatElapsed(83_900)).toBe('01:23')
    expect(formatElapsed(3_723_000)).toBe('1:02:03')
  })

  it('tamanho em MB', () => {
    expect(formatSize(0)).toBe('0,0 MB')
    expect(formatSize(2_202_010)).toBe('2,1 MB')
  })
})
