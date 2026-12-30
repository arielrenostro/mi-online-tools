import { useRecordingStore } from '@/store/recordingStore'

/** Ponto vermelho piscando, em qualquer tela, enquanto uma gravação está escrevendo. */
export function RecordingMark({ className = '' }: { className?: string }) {
  const recording = useRecordingStore(s => s.state === 'recording')
  if (!recording) return null
  return <span role="img" aria-label="Gravando" className={`h-2.5 w-2.5 flex-shrink-0 animate-pulse rounded-full bg-red-500 ${className}`} />
}
