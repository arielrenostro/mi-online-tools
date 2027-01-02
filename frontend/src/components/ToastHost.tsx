import { useToastStore } from '@/store/toastStore'

/** Pilha de toasts sempre no canto superior direito (abaixo da barra de título); a ação opcional só roda no clique do usuário. */
export function ToastHost() {
  const toasts  = useToastStore(s => s.toasts)
  const dismiss = useToastStore(s => s.dismiss)

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-[calc(3.5rem+env(safe-area-inset-top))] right-[calc(1rem+env(safe-area-inset-right))] z-[60] flex max-w-[calc(100vw-2rem)] flex-col gap-2 items-end" role="status" aria-live="polite">
      {toasts.map(t => (
        <div
          key={t.id}
          role={t.tone === 'error' ? 'alert' : undefined}
          className={`flex max-w-md items-center gap-3 bg-gray-800 border rounded-lg shadow-xl px-4 py-3 text-sm text-gray-100 ${t.tone === 'error' ? 'border-danger' : 'border-gray-600'}`}
        >
          <span>{t.message}</span>
          {t.actionLabel && t.onAction && (
            <button
              onClick={() => { t.onAction?.(); dismiss(t.id) }}
              className="text-accent hover:text-accent-hover font-medium whitespace-nowrap"
            >
              {t.actionLabel}
            </button>
          )}
          <button onClick={() => dismiss(t.id)} aria-label="Fechar" className="text-gray-500 hover:text-gray-300 leading-none text-lg">×</button>
        </div>
      ))}
    </div>
  )
}
