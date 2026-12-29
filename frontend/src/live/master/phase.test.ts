import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createPhaseController, parseX02, PHASE_TIMEOUT_MS, withPhase, type EnginePhaseState,
} from './phase'

const NEG = '#X02;600;400;6;0;117;8000;6100;6300;5;2000;1750;0;1960;2;100;2'
const POS = '#X02;600;400;6;0;117;8000;6100;6300;5;2000;1750;1;1960;2;100;2'
const ODD = '#X02;600;400;6;0;117;8000;6100;6300;5;2000;1750;2;1960;2;100;2'

describe('bloco #X02', () => {
  it('lê os 16 inteiros e recusa o resto', () => {
    expect(parseX02(NEG)).toHaveLength(16)
    expect(parseX02(NEG.slice(0, NEG.lastIndexOf(';')))).toBeNull()
    expect(parseX02(`${NEG};1`)).toBeNull()
    expect(parseX02(NEG.replace(';400;', ';4x0;'))).toBeNull()
    expect(parseX02(NEG.replace(';400;', ';;'))).toBeNull()
    expect(parseX02(NEG.replace('#X02', '#X01'))).toBeNull()
  })

  it('troca só a posição 11, sem alterar a entrada', () => {
    const block = parseX02(NEG)!
    const changed = withPhase(block, 1)
    expect(changed).toEqual(parseX02(POS))
    expect(block).toEqual(parseX02(NEG))
  })
})

describe('sequência da fase', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  function setup(first = NEG) {
    const sent: string[] = []
    let state!: EnginePhaseState
    const phase = createPhaseController({ send: c => sent.push(c), onState: s => { state = s } })
    phase.read()
    phase.onLine(first)
    sent.length = 0
    return { phase, sent, state: () => state }
  }

  /** Confirma a troca e responde as duas leituras: o bloco já foi escrito. */
  function writing() {
    const t = setup()
    t.phase.invert(1)
    t.phase.onLine(NEG)
    t.phase.onLine(NEG)
    return t
  }

  it('mostra a fase lida; valor fora de 0/1 é desconhecido e não inverte', () => {
    expect(setup(NEG).state().value).toBe(0)
    expect(setup(POS).state().value).toBe(1)
    const t = setup(ODD)
    expect(t.state().value).toBeNull()
    t.phase.invert(1)
    expect(t.sent).toEqual([])
  })

  it('lê duas vezes, grava, espera o eco e só então relê', () => {
    const t = setup()
    t.phase.invert(1)
    expect(t.state().activity).toBe('changing')
    expect(t.sent).toEqual(['#X02'])
    t.phase.onLine(NEG)
    expect(t.sent).toEqual(['#X02', '#X02'])
    t.phase.onLine(NEG)
    expect(t.sent).toEqual(['#X02', '#X02', POS])
    t.phase.onLine(POS) // eco
    expect(t.state().activity).toBe('changing')
    expect(t.sent).toEqual(['#X02', '#X02', POS, '#X02'])
    t.phase.onLine(POS)
    expect(t.state()).toEqual({ value: 1, activity: 'idle', message: 'Fase aplicada (não gravada na memória)' })
    expect(t.sent).not.toContain('#D04')
  })

  it('o eco não vale como confirmação', () => {
    const t = writing()
    t.phase.onLine(POS) // eco
    t.phase.onLine(NEG) // a ECU não aplicou
    expect(t.state()).toEqual({ value: 0, activity: 'idle', message: 'A ECU manteve a fase Negativa' })
  })

  it('leituras diferentes não gravam nada', () => {
    const t = setup()
    t.phase.invert(1)
    t.phase.onLine(NEG)
    t.phase.onLine(NEG.replace(';600;', ';601;'))
    expect(t.sent).toEqual(['#X02', '#X02'])
    expect(t.state()).toMatchObject({ value: 0, activity: 'idle', message: 'Leituras diferentes; nada foi gravado' })
  })

  it('ECU já na fase pedida conta como aplicada, sem gravar', () => {
    const t = setup()
    t.phase.invert(1)
    t.phase.onLine(POS)
    t.phase.onLine(POS)
    expect(t.sent).toEqual(['#X02', '#X02'])
    expect(t.state()).toMatchObject({ value: 1, message: 'Fase aplicada (não gravada na memória)' })
  })

  it('sem resposta antes de gravar, nada é gravado', () => {
    const t = setup()
    t.phase.invert(1)
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    t.phase.onLine(NEG)
    expect(t.sent).toEqual(['#X02'])
    expect(t.state()).toEqual({ value: 0, activity: 'idle', message: 'Sem resposta da ECU' })
  })

  it('resposta corrompida abandona a troca', () => {
    const t = setup()
    t.phase.invert(1)
    t.phase.onLine('#X02;1;2;3')
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    expect(t.sent).toEqual(['#X02'])
    expect(t.state()).toMatchObject({ activity: 'idle', message: 'Resposta #X02 inválida' })
  })

  it('sem eco, o resultado é desconhecido e não há releitura', () => {
    const t = writing()
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    t.phase.onLine(POS) // eco atrasado: ignorado
    expect(t.sent).toEqual(['#X02', '#X02', POS])
    expect(t.state()).toEqual({ value: null, activity: 'idle', message: 'Resultado desconhecido: a ECU não confirmou' })
  })

  it('sem resposta à releitura, o resultado é desconhecido', () => {
    const t = writing()
    t.phase.onLine(POS)
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    expect(t.state()).toMatchObject({ value: null, message: 'Resultado desconhecido: a ECU não confirmou' })
  })

  it('leitura sem resposta deixa a fase desconhecida e permite ler de novo', () => {
    const t = setup()
    t.phase.read()
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    expect(t.state()).toEqual({ value: null, activity: 'idle', message: 'Sem resposta da ECU' })
    t.phase.read()
    t.phase.onLine(POS)
    expect(t.state()).toEqual({ value: 1, activity: 'idle', message: null })
  })

  it('não começa outra troca durante uma, e reset abandona tudo', () => {
    const t = setup()
    t.phase.invert(1)
    t.phase.invert(1)
    t.phase.read()
    expect(t.sent).toEqual(['#X02'])
    t.phase.reset()
    t.phase.onLine(NEG)
    vi.advanceTimersByTime(PHASE_TIMEOUT_MS)
    expect(t.sent).toEqual(['#X02'])
    expect(t.state()).toEqual({ value: null, activity: 'idle', message: null })
  })
})
