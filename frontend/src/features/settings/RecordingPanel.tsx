import { Switch } from '@/components/ui/Switch'
import { useRecordingStore } from '@/store/recordingStore'

/** Seção "Gravação": o automático do datalog ao vivo. */
export function RecordingPanel() {
  const auto = useRecordingStore(s => s.auto)
  const setAuto = useRecordingStore(s => s.setAuto)

  return (
    <section aria-labelledby="recording-title">
      <h2 id="recording-title" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Gravação</h2>
      <div className="flex items-center justify-between gap-3 text-sm text-gray-300">
        <span>Gravar Datalog automaticamente</span>
        <Switch checked={auto} onChange={setAuto} label="Gravar Datalog automaticamente" />
      </div>
      <p className="mt-2 text-xs text-gray-500">Começa a gravar quando a ECU começa a transmitir.</p>
    </section>
  )
}
