/** Mantém a tela ligada (Screen Wake Lock API); o navegador solta o bloqueio quando a página some. */
interface Sentinel { release(): Promise<void>; addEventListener(type: 'release', fn: () => void): void }
interface WakeLockNavigator { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } }
interface VisibilityDocument {
  visibilityState: string
  addEventListener(type: 'visibilitychange', fn: () => void): void
}

export function createScreenWakeLock(nav: WakeLockNavigator, doc: VisibilityDocument) {
  let wanted = false
  let pending = false
  let sentinel: Sentinel | null = null

  async function acquire() {
    if (!wanted || sentinel || pending || !nav.wakeLock || doc.visibilityState !== 'visible') return
    pending = true
    try {
      const acquired = await nav.wakeLock.request('screen')
      if (!wanted) return void acquired.release()
      sentinel = acquired
      acquired.addEventListener('release', () => { if (sentinel === acquired) sentinel = null })
    } catch {
      // Recusado (bateria fraca, por exemplo): tenta de novo na próxima volta à página.
    } finally {
      pending = false
    }
  }

  doc.addEventListener('visibilitychange', () => { void acquire() })

  return {
    supported: !!nav.wakeLock,
    enable() {
      wanted = true
      return acquire()
    },
    disable() {
      wanted = false
      const held = sentinel
      sentinel = null
      return held?.release()
    },
  }
}
