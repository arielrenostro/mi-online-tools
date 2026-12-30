import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UPDATE_CHECK_MS, watchForUpdates } from './watchForUpdates'

function fakeDocument() {
  let listener = () => {}
  return {
    visibilityState: 'visible' as DocumentVisibilityState,
    addEventListener: (_: string, fn: () => void) => { listener = fn },
    removeEventListener: () => { listener = () => {} },
    change(state: DocumentVisibilityState) { this.visibilityState = state; listener() },
  }
}

describe('watchForUpdates', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('checa ao voltar para o primeiro plano, não ao sair dele', () => {
    const update = vi.fn(async () => {})
    const doc = fakeDocument()
    watchForUpdates({ update }, doc)
    doc.change('hidden')
    expect(update).not.toHaveBeenCalled()
    doc.change('visible')
    expect(update).toHaveBeenCalledTimes(1)
  })

  it('checa de hora em hora até ser desligado', () => {
    const update = vi.fn(async () => {})
    const doc = fakeDocument()
    const stop = watchForUpdates({ update }, doc)
    vi.advanceTimersByTime(UPDATE_CHECK_MS * 2)
    expect(update).toHaveBeenCalledTimes(2)
    stop()
    vi.advanceTimersByTime(UPDATE_CHECK_MS)
    doc.change('visible')
    expect(update).toHaveBeenCalledTimes(2)
  })

  it('ignora a falha de uma checagem sem rede', async () => {
    const update = vi.fn(() => Promise.reject(new TypeError('offline')))
    const doc = fakeDocument()
    watchForUpdates({ update }, doc)
    doc.change('visible')
    await vi.advanceTimersByTimeAsync(0)
    expect(update).toHaveBeenCalledTimes(1)
  })
})
