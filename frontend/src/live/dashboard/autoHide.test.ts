import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAutoHide } from './autoHide'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('createAutoHide', () => {
  it('esconde 4 s depois do último toque', () => {
    const onChange = vi.fn()
    const auto = createAutoHide(onChange)
    auto.reveal()
    vi.advanceTimersByTime(3999)
    expect(onChange).not.toHaveBeenCalledWith(true)
    auto.reveal()
    vi.advanceTimersByTime(3999)
    expect(onChange).not.toHaveBeenCalledWith(true)
    vi.advanceTimersByTime(1)
    expect(onChange).toHaveBeenLastCalledWith(true)
  })

  it('parar mostra tudo e não esconde depois', () => {
    const onChange = vi.fn()
    const auto = createAutoHide(onChange)
    auto.reveal()
    auto.stop()
    vi.advanceTimersByTime(10_000)
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(onChange).not.toHaveBeenCalledWith(true)
  })

  it('tocar só reinicia a contagem com a interface à vista; escondida, quem a traz é o clique', () => {
    const onChange = vi.fn()
    const auto = createAutoHide(onChange)
    auto.reveal()
    vi.advanceTimersByTime(3000)
    auto.keep()
    vi.advanceTimersByTime(3999)
    expect(onChange).not.toHaveBeenCalledWith(true)
    vi.advanceTimersByTime(1)
    onChange.mockClear()
    auto.keep()
    expect(onChange).not.toHaveBeenCalled()
  })
})
