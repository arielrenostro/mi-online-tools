import { describe, expect, it } from 'vitest'
import { updateWarnings } from './updateWarnings'

describe('updateWarnings', () => {
  it('não avisa nada sem conexão nem gravação', () => {
    expect(updateWarnings(false, 'idle')).toEqual([])
  })

  it('avisa que a conexão com a ECU cai', () => {
    expect(updateWarnings(true, 'idle')).toEqual(['A conexão com a ECU vai cair.'])
  })

  it('avisa que a gravação é encerrada', () => {
    expect(updateWarnings(true, 'recording')).toEqual([
      'A conexão com a ECU vai cair.',
      'A gravação em andamento será encerrada. O que já foi gravado fica salvo.',
    ])
  })

  it('avisa também com a gravação pausada e sem conexão', () => {
    expect(updateWarnings(false, 'paused')).toEqual([
      'A gravação pausada será encerrada. O que já foi gravado fica salvo.',
    ])
  })
})
