import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bindUnlock, createAlarmSound } from './sound'

function fakeContext(state = 'running') {
  const beeps: { start: number; frequency: number; stopped: number }[] = []
  const context = {
    state,
    currentTime: 0,
    destination: {},
    resume: vi.fn(async () => { context.state = 'running' }),
    createGain: () => ({ gain: { value: 1 }, connect: () => {} }),
    createOscillator: () => {
      const beep = { start: -1, frequency: 0, stopped: 0 }
      beeps.push(beep)
      return {
        type: 'sine',
        frequency: { set value(v: number) { beep.frequency = v } },
        connect: () => {},
        disconnect: () => {},
        start: (at: number) => { beep.start = at },
        stop: () => { beep.stopped++ },
      }
    },
  }
  return { context, beeps, sound: createAlarmSound(() => context as unknown as AudioContext) }
}

const warn = { key: 'a', severity: 'WARN' as const }

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('createAlarmSound', () => {
  it('Warn toca 2 bipes e repete depois da pausa; Crítico toca 4, mais agudo', () => {
    const { sound, beeps } = fakeContext()
    sound.play(warn)
    expect(beeps.map(b => b.frequency)).toEqual([880, 880])
    vi.advanceTimersByTime(1400)
    expect(beeps).toHaveLength(4)
    sound.play({ key: 'c', severity: 'CRITICAL' })
    expect(beeps.slice(4).map(b => b.frequency)).toEqual([1200, 1200, 1200, 1200])
  })

  it('a mesma chave não reinicia; outra corta o que estava agendado e começa já', () => {
    const { sound, beeps } = fakeContext()
    sound.play(warn)
    sound.play(warn)
    expect(beeps).toHaveLength(2)
    sound.play({ key: 'b', severity: 'WARN' })
    expect(beeps).toHaveLength(4)
    // Uma parada vem do agendamento e a outra do corte.
    expect(beeps.map(b => b.stopped)).toEqual([2, 2, 1, 1])
  })

  it('null cala e não agenda mais', () => {
    const { sound, beeps } = fakeContext()
    sound.play(warn)
    sound.play(null)
    vi.advanceTimersByTime(10_000)
    expect(beeps).toHaveLength(2)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('bloqueado enquanto há o que tocar e o navegador não libera', () => {
    const { sound, context, beeps } = fakeContext('suspended')
    sound.play(warn)
    expect(sound.blocked()).toBe(true)
    expect(beeps).toHaveLength(0)
    sound.unlock()
    expect(context.resume).toHaveBeenCalled()
    expect(sound.blocked()).toBe(false)
    vi.advanceTimersByTime(1400)
    expect(beeps).toHaveLength(2)
    context.state = 'suspended'
    sound.play(null)
    expect(sound.blocked()).toBe(false)
  })

  // `playback` ignora a chave de silencioso, mas interrompe a música: só vale enquanto há alarme.
  it('assume o áudio do iPhone só enquanto toca', () => {
    const audioSession = { type: 'auto' }
    vi.stubGlobal('navigator', { audioSession })
    const { sound } = fakeContext()
    sound.unlock()
    expect(audioSession.type).toBe('transient')
    sound.play(warn)
    expect(audioSession.type).toBe('playback')
    sound.play(null)
    expect(audioSession.type).toBe('transient')
    vi.unstubAllGlobals()
  })

  it('sem Web Audio nada lança', () => {
    const sound = createAlarmSound(() => { throw new Error('sem áudio') })
    expect(() => { sound.unlock(); sound.play(warn) }).not.toThrow()
    expect(sound.blocked()).toBe(true)
    sound.play(null)
  })
})

describe('bindUnlock', () => {
  // No toque, `pointerdown` não conta como gesto do usuário: o navegador só libera no fim do toque.
  it.each(['pointerup', 'touchend', 'click', 'keydown'])('%s libera o áudio, e a limpeza desliga', type => {
    const target = new EventTarget()
    const unlock = vi.fn()
    const off = bindUnlock(target, unlock)
    target.dispatchEvent(new Event(type))
    expect(unlock).toHaveBeenCalledTimes(1)
    off()
    target.dispatchEvent(new Event(type))
    expect(unlock).toHaveBeenCalledTimes(1)
  })
})
