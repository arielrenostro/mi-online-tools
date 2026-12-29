import { describe, expect, it } from 'vitest'
import { createScreenWakeLock } from './wakeLock'

function fakes() {
  let requests = 0
  let releases = 0
  let onVisibility = () => {}
  let onRelease = () => {}
  const doc = {
    visibilityState: 'visible',
    addEventListener: (_: 'visibilitychange', fn: () => void) => { onVisibility = fn },
  }
  const nav = {
    wakeLock: {
      request: async () => {
        requests++
        return {
          release: async () => { releases++ },
          addEventListener: (_: 'release', fn: () => void) => { onRelease = fn },
        }
      },
    },
  }
  /** O navegador solta o bloqueio ao esconder a página e avisa ao voltar. */
  const hideAndShow = async () => { onRelease(); onVisibility(); await Promise.resolve() }
  return { doc, nav, hideAndShow, counts: () => ({ requests, releases }) }
}

describe('tela ligada', () => {
  it('pede uma vez, pede de novo ao voltar à página e libera ao encerrar', async () => {
    const f = fakes()
    const lock = createScreenWakeLock(f.nav, f.doc)
    await lock.enable()
    await lock.enable()
    expect(f.counts().requests).toBe(1)
    await f.hideAndShow()
    expect(f.counts().requests).toBe(2)
    await lock.disable()
    expect(f.counts().releases).toBe(1)
    await f.hideAndShow()
    expect(f.counts().requests).toBe(2)
  })

  it('informa a falta de suporte e não falha', async () => {
    const lock = createScreenWakeLock({}, fakes().doc)
    expect(lock.supported).toBe(false)
    await lock.enable()
    await lock.disable()
  })
})
