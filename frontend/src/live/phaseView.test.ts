import { describe, expect, it } from 'vitest'
import { phaseView } from './phaseView'

describe('linha da fase', () => {
  it('fase conhecida pode ser invertida', () => {
    expect(phaseView({ value: 0, activity: 'idle', message: null }, true))
      .toEqual({ label: 'Negativa', target: 1, canRead: false, status: null })
    expect(phaseView({ value: 1, activity: 'idle', message: 'ok' }, true))
      .toEqual({ label: 'Positiva', target: 0, canRead: false, status: 'ok' })
  })

  it('desconhecida só oferece ler de novo', () => {
    expect(phaseView({ value: null, activity: 'idle', message: 'Sem resposta da ECU' }, true))
      .toEqual({ label: '—', target: null, canRead: true, status: 'Sem resposta da ECU' })
  })

  it('em andamento não oferece nada e diz o que faz', () => {
    expect(phaseView({ value: 0, activity: 'changing', message: null }, true))
      .toMatchObject({ target: null, canRead: false, status: 'Enviando para a ECU…' })
    expect(phaseView({ value: null, activity: 'reading', message: null }, true))
      .toMatchObject({ target: null, canRead: false, status: 'Lendo a fase…' })
  })

  it('sem dados não oferece nada', () => {
    expect(phaseView({ value: null, activity: 'idle', message: null }, false))
      .toEqual({ label: '—', target: null, canRead: false, status: null })
  })
})
