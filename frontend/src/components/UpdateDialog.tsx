import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/Button'
import { updateWarnings } from '@/pwa/updateWarnings'
import { watchForUpdates } from '@/pwa/watchForUpdates'
import { useLiveStore } from '@/store/liveStore'
import { useRecordingStore } from '@/store/recordingStore'

/** Uma escrita presa no armazenamento não pode segurar a atualização. */
const FLUSH_TIMEOUT_MS = 2000

/** Pergunta se a versão nova, já baixada, deve assumir agora (recarregando o app). */
export function UpdateDialog() {
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>()
  // "Depois" vale até o app ser carregado de novo, mesmo que saia outra versão.
  const [postponed, setPostponed] = useState(false)
  const [updating, setUpdating] = useState(false)
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW: (_url, r) => setRegistration(r),
  })
  const connected = useLiveStore(s => s.bridge?.state === 'connected' || s.bridge?.state === 'reconnecting')
  const recording = useRecordingStore(s => s.state)
  const open = needRefresh && !postponed

  useEffect(() => {
    if (registration) return watchForUpdates(registration, document)
  }, [registration])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPostponed(true) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  async function update() {
    setUpdating(true)
    await Promise.race([
      useRecordingStore.getState().flush(),
      new Promise(resolve => setTimeout(resolve, FLUSH_TIMEOUT_MS)),
    ])
    // A biblioteca não recarrega uma página que começou sem service worker (primeira visita).
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    await updateServiceWorker(true)
  }

  const warnings = updateWarnings(connected, recording)

  return (
    // Acima dos outros modais e dos avisos; só o indicador de ocupado fica na frente.
    <div role="dialog" aria-modal="true" aria-labelledby="update-title" className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setPostponed(true)} />
      <div className="relative w-full max-w-sm rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl">
        <h2 id="update-title" className="text-base font-semibold text-gray-100">Nova versão disponível</h2>
        <p className="mt-2 text-sm text-gray-300">Atualize para usar a versão mais recente. O app será recarregado.</p>
        {warnings.map(warning => (
          <p key={warning} className="mt-2 text-sm text-yellow-300">{warning}</p>
        ))}
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setPostponed(true)} disabled={updating}>Depois</Button>
          <Button onClick={() => { void update() }} disabled={updating}>Atualizar agora</Button>
        </div>
      </div>
    </div>
  )
}
