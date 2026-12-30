import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ANSWER_TIMEOUT_MS, createExchange, LinkLostError, SETTLE_MS, type Ask } from './exchange'

describe('fila de comandos', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  function setup() {
    const sent: string[] = []
    const busy: boolean[] = []
    const exchange = createExchange({ send: c => sent.push(c), discard: () => {}, onBusy: b => busy.push(b) })
    const tick = () => vi.advanceTimersByTimeAsync(0)
    return { exchange, sent, busy, tick }
  }
  const one = (command: string) => (ask: Ask) => ask(command)

  it('para uma vez, roda o lote em ordem e retoma uma vez', async () => {
    const t = setup()
    const a = t.exchange.run(one('#F01'))
    const b = t.exchange.run(one('#F02'))
    expect(t.sent).toEqual(['#D00'])
    await vi.advanceTimersByTimeAsync(SETTLE_MS)
    expect(t.exchange.onLine('#D01;frame')).toBe(false)
    t.exchange.onLine('#F01;1')
    await t.tick()
    t.exchange.onLine('#F02;2')
    await t.tick()
    expect([await a, await b]).toEqual(['#F01;1', '#F02;2'])
    expect(t.sent).toEqual(['#D00', '#F01', '#F02', '#D01'])
    expect(t.busy).toEqual([true, false])
  })

  it('sem resposta devolve null e segue a fila', async () => {
    const t = setup()
    const a = t.exchange.run(one('#F01'))
    await vi.advanceTimersByTimeAsync(SETTLE_MS + ANSWER_TIMEOUT_MS)
    expect(await a).toBeNull()
    expect(t.sent).toEqual(['#D00', '#F01', '#D01'])
  })

  it('na queda falha o que está em curso e na fila, sem retomar', async () => {
    const t = setup()
    const a = t.exchange.run(one('#F01')).catch(e => e)
    const b = t.exchange.run(one('#F02')).catch(e => e)
    await vi.advanceTimersByTimeAsync(SETTLE_MS)
    t.exchange.abort()
    await vi.advanceTimersByTimeAsync(60_000)
    expect([await a, await b].map(e => e instanceof LinkLostError)).toEqual([true, true])
    expect(t.sent).toEqual(['#D00', '#F01'])
    expect(t.busy).toEqual([true])
  })
})
