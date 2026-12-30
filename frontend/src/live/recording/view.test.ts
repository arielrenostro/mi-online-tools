import { describe, expect, it } from 'vitest'
import { formatDuration, formatSize, recordingView, splitFileName } from './view'

const base = { state: 'idle', ready: true, auto: false, error: null } as const

describe('recordingView', () => {
  it('oferece as ações de cada estado, como no Android', () => {
    expect(recordingView(base)).toEqual({ actions: ['start'], canStart: true, message: null })
    expect(recordingView({ ...base, state: 'recording' }).actions).toEqual(['pause', 'stop'])
    expect(recordingView({ ...base, state: 'paused', ready: false }).actions).toEqual(['resume', 'stop'])
  })

  it('sem ECU, "Iniciar" fica visível e desabilitado, com a explicação', () => {
    expect(recordingView({ ...base, ready: false })).toEqual({
      actions: ['start'], canStart: false, message: 'Conecte-se a uma ECU para iniciar uma gravação',
    })
    expect(recordingView({ ...base, ready: false, auto: true }).message)
      .toBe('Gravação automática ativada — vai iniciar assim que conectar a uma ECU')
  })

  it('avisa quando a escrita está presa, mantendo os controles', () => {
    expect(recordingView({ ...base, state: 'recording', error: 'stuck' })).toMatchObject({
      actions: ['pause', 'stop'],
      message: 'A gravação não está sendo salva: feche outras abas ou janelas do app.',
    })
  })

  it('avisa da falha ao salvar', () => {
    expect(recordingView({ ...base, error: 'save' }).message)
      .toBe('Não foi possível salvar a gravação: verifique o espaço do aparelho.')
  })
})

describe('formatos', () => {
  it('duração em mm:ss, com os minutos sem limite', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(83_900)).toBe('01:23')
    expect(formatDuration(3_723_000)).toBe('62:03')
  })

  it('o nome é dividido antes da data, que nunca é cortada', () => {
    expect(splitFileName('master_log_20261229_184205_simulador.csv'))
      .toEqual(['master_log_', '20261229_184205_simulador.csv'])
    expect(splitFileName('outro.csv')).toEqual(['outro.csv', ''])
  })

  it('tamanho em MB de um milhão de bytes, com duas casas', () => {
    expect(formatSize(0)).toBe('0,00 MB')
    expect(formatSize(2_100_000)).toBe('2,10 MB')
  })
})
