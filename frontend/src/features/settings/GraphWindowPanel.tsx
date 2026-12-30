import { useEffect, useState } from 'react'
import { useDashboardStore } from '@/store/dashboardStore'

/** Seção "Gráficos ao vivo": a janela de tempo dos gráficos dos Painéis. */
export function GraphWindowPanel() {
  const seconds = useDashboardStore(s => s.graphWindowSeconds)
  const set     = useDashboardStore(s => s.setGraphWindowSeconds)
  const [text, setText] = useState(String(seconds))
  useEffect(() => { setText(String(seconds)) }, [seconds])

  // Grava só ao sair do campo: limitar a cada tecla estragaria a digitação.
  function commit() {
    const typed = Number(text.trim().replace(',', '.'))
    if (text.trim() !== '' && Number.isFinite(typed)) set(typed)
    setText(String(useDashboardStore.getState().graphWindowSeconds))
  }

  return (
    <section aria-labelledby="graph-window-title">
      <h2 id="graph-window-title" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Gráficos ao vivo</h2>
      <label className="flex items-center gap-2 text-xs text-gray-400">
        <span className="w-40 flex-shrink-0">Janela de tempo</span>
        <input
          type="text"
          inputMode="numeric"
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') commit() }}
          className="w-24 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-gray-200"
        />
        <span className="text-gray-500">s (10 a 120)</span>
      </label>
    </section>
  )
}
