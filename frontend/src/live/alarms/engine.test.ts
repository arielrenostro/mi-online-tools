import { describe, expect, it } from 'vitest'
import type { DatalogRow } from '@/types/datalog'
import { createAlarmEngine, matches } from './engine'
import type { AlarmDef, Condition, Operator } from './model'

const row = (values: Record<string, number>): DatalogRow => ({ timestamp_ms: 0, ...values })
const cond = (signal: string, operator: Operator, value: number): Condition => ({ signal, operator, value })
const alarm = (id: string, conditions = [cond('CLT', '>', 100)], extra: Partial<AlarmDef> = {}): AlarmDef =>
  ({ id, name: '', description: '', enabled: true, severity: 'WARN', sound: true, durationSeconds: 0, conditions, ...extra })
const HOT = row({ CLT: 110 })
const COLD = row({ CLT: 90 })

/** `at` avalia um instante; `run` avalia de 250 em 250 ms, como o app. Os dois devolvem os ids. */
function bench(...initial: AlarmDef[]) {
  const engine = createAlarmEngine()
  const state = { alarms: initial }
  const at = (t: number, values: DatalogRow | null) => engine.evaluate(state.alarms, values, t).map(a => a.alarm.id)
  const run = (from: number, to: number, values: DatalogRow) => {
    let ids: string[] = []
    for (let t = from; t <= to; t += 250) ids = at(t, values)
    return ids
  }
  return { engine, state, at, run }
}

describe('matches', () => {
  it.each([
    ['<', [true, false, false]], ['<=', [true, true, false]], ['=', [false, true, false]],
    ['≠', [true, false, true]], ['>=', [false, true, true]], ['>', [false, false, true]],
  ] as const)('%s com 9, 10 e 11 contra 10', (operator, expected) => {
    expect([9, 10, 11].map(v => matches(cond('CLT', operator, 10), row({ CLT: v })))).toEqual(expected)
  })
  it('igualdade tolera o ponto flutuante', () => {
    expect(matches(cond('CLT', '=', 0.3), row({ CLT: 0.1 + 0.2 }))).toBe(true)
  })
  it('sinal ausente é falso, também em ≠', () => {
    for (const op of ['<', '≠'] as const) expect(matches(cond('MAP', op, 10), HOT)).toBe(false)
  })
})

describe('createAlarmEngine', () => {
  it('duas condições precisam valer juntas', () => {
    const { at } = bench(alarm('a', [cond('RPM', '>', 2000), cond('Pressão Óleo', '<', 2)]))
    expect(at(0, row({ RPM: 2500, 'Pressão Óleo': 3 }))).toEqual([])
    expect(at(250, row({ RPM: 2500, 'Pressão Óleo': 1 }))).toEqual(['a'])
  })

  it('desligado nunca dispara', () => {
    expect(bench(alarm('a', undefined, { enabled: false })).at(0, HOT)).toEqual([])
  })

  it('duração mínima, sem interrupção', () => {
    const { run } = bench(alarm('a', undefined, { durationSeconds: 10 }))
    expect(run(0, 9750, HOT)).toEqual([])
    expect(run(10_000, 10_000, HOT)).toEqual(['a'])
    const again = bench(alarm('a', undefined, { durationSeconds: 10 }))
    again.run(0, 5750, HOT)
    again.run(6000, 6750, COLD)
    expect(again.run(7000, 16_750, HOT)).toEqual([])
    expect(again.run(17_000, 17_000, HOT)).toEqual(['a'])
  })

  it('permanece 3 s depois de disparar', () => {
    const { at } = bench(alarm('a'))
    at(0, HOT)
    expect(at(1000, COLD)).toEqual(['a'])
    expect(at(2999, COLD)).toEqual(['a'])
    expect(at(3000, COLD)).toEqual([])
  })

  it('voltar a ser verdadeiro renova os 3 s', () => {
    const { at } = bench(alarm('a'))
    at(0, HOT)
    at(1000, COLD)
    at(2000, HOT)
    at(2250, COLD)
    expect(at(4999, COLD)).toEqual(['a'])
    expect(at(5000, COLD)).toEqual([])
  })

  it('sem dados zera na hora, inclusive a contagem', () => {
    const fired = bench(alarm('a'))
    fired.at(0, HOT)
    expect(fired.at(250, null)).toEqual([])
    const counting = bench(alarm('a', undefined, { durationSeconds: 10 }))
    counting.run(0, 8000, HOT)
    counting.at(8250, null)
    expect(counting.run(8500, 18_250, HOT)).toEqual([])
    expect(counting.run(18_500, 18_500, HOT)).toEqual(['a'])
  })

  it('uma lacuna entre avaliações recomeça a contagem', () => {
    const { at, run } = bench(alarm('a', undefined, { durationSeconds: 10 }))
    at(0, HOT)
    expect(at(20_000, HOT)).toEqual([])
    expect(run(20_250, 30_000, HOT)).toEqual(['a'])
  })

  it('urgência: crítico primeiro, depois o mais antigo', () => {
    const { at } = bench(
      alarm('w1'), alarm('w2', [cond('RPM', '>', 1)]), alarm('c', [cond('MAP', '>', 1)], { severity: 'CRITICAL' }))
    at(0, row({ RPM: 2 }))
    at(250, row({ RPM: 2, CLT: 110 }))
    expect(at(500, row({ RPM: 2, CLT: 110, MAP: 2 }))).toEqual(['c', 'w2', 'w1'])
  })

  it('silenciar esconde só aquele até o tempo acabar', () => {
    const { engine, at, run, state } = bench(alarm('a'), alarm('b'))
    at(0, HOT)
    engine.silence('a', 30_000)
    expect(at(250, HOT)).toEqual(['b'])
    run(500, 5000, COLD)
    expect(run(5250, 29_750, HOT)).toEqual(['b'])
    const back = engine.evaluate(state.alarms, HOT, 30_000)
    expect(back.map(x => [x.alarm.id, x.firedAt])).toEqual([['b', 5250], ['a', 30_000]])
  })

  it('perder os dados não desfaz o silêncio', () => {
    const { engine, at } = bench(alarm('a'))
    at(0, HOT)
    engine.silence('a', 30_000)
    at(250, null)
    expect(at(500, HOT)).toEqual([])
  })

  it('editar ou desligar limpa silêncio, contagem e permanência', () => {
    const { engine, state, at } = bench(alarm('a'))
    at(0, HOT)
    engine.silence('a', 30_000)
    state.alarms = [alarm('a', undefined, { name: 'novo' })]
    expect(at(250, HOT)).toEqual(['a'])
    state.alarms = [alarm('a', undefined, { enabled: false })]
    expect(at(500, HOT)).toEqual([])
    state.alarms = [alarm('a')]
    expect(at(750, COLD)).toEqual([])
  })
})
