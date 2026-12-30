import { useEffect, useState } from 'react'
import { useAlarmStore } from '@/store/alarmStore'

/** Seção "Alarmes": quanto tempo um alarme silenciado fica quieto. */
export function AlarmPanel() {
  const seconds = useAlarmStore(s => s.silenceSeconds)
  const set     = useAlarmStore(s => s.setSilenceSeconds)
  const [text, setText] = useState(String(seconds))
  useEffect(() => { setText(String(seconds)) }, [seconds])

  // Grava só ao sair do campo: limitar a cada tecla estragaria a digitação.
  function commit() {
    const typed = Number(text.trim().replace(',', '.'))
    if (text.trim() !== '' && Number.isFinite(typed)) set(typed)
    setText(String(useAlarmStore.getState().silenceSeconds))
  }

  return (
    <section aria-labelledby="alarm-settings-title">
      <h2 id="alarm-settings-title" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Alarmes</h2>
      <label className="flex items-center gap-2 text-xs text-gray-400">
        <span className="w-40 flex-shrink-0">Silenciar por</span>
        <input
          type="text"
          inputMode="numeric"
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') commit() }}
          className="w-24 bg-gray-900 border border-gray-700 rounded px-2 py-1 text-gray-200"
        />
        <span className="text-gray-500">s (5 a 600)</span>
      </label>
    </section>
  )
}
