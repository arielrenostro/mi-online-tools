export const UPDATE_CHECK_MS = 60 * 60 * 1000

interface VisibilityTarget {
  visibilityState: DocumentVisibilityState
  addEventListener(type: 'visibilitychange', fn: () => void): void
  removeEventListener(type: 'visibilitychange', fn: () => void): void
}

/** Procura versão nova ao voltar para o app e de hora em hora. Devolve quem desliga. */
export function watchForUpdates(registration: { update(): Promise<unknown> }, doc: VisibilityTarget): () => void {
  // Sem rede a checagem falha: a próxima tenta de novo.
  const check = () => { void registration.update().catch(() => {}) }
  const onVisibility = () => { if (doc.visibilityState === 'visible') check() }
  doc.addEventListener('visibilitychange', onVisibility)
  const timer = setInterval(check, UPDATE_CHECK_MS)
  return () => {
    doc.removeEventListener('visibilitychange', onVisibility)
    clearInterval(timer)
  }
}
