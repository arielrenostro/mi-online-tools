import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { CSV_HEADER } from '@/live/recording/csv'
import type { RecordingMeta } from '@/live/recording/recorder'
import { formatElapsed, formatSize } from '@/live/recording/view'
import { recordingStorage } from '@/persistence/recordingPersistence'
import { useLogStore } from '@/store/logStore'
import { useRecordingStore } from '@/store/recordingStore'
import { useToastStore } from '@/store/toastStore'
import { shareFile } from '@/utils/shareFile'

const START = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

const toast = (message: string) => useToastStore.getState().show({ message })

async function buildFile(meta: RecordingMeta): Promise<File> {
  const chunks = await recordingStorage.readChunks(meta.id)
  return new File([`${CSV_HEADER}\n`, ...chunks], meta.filename, { type: 'text/csv' })
}

/** Gravações feitas no app, ainda não processadas: só viram log ao "Abrir". */
export function RecordingList() {
  const list     = useRecordingStore(s => s.list)
  const activeId = useRecordingStore(s => s.activeId)
  const [busy, setBusy] = useState<string | null>(null)
  const [removing, setRemoving] = useState<RecordingMeta | null>(null)
  /** Arquivo já montado, esperando um novo toque para compartilhar. */
  const ready = useRef<{ id: string; file: File } | null>(null)

  // Uma gravação feita (ou abandonada) em outra aba não avisa esta.
  useEffect(() => { void useRecordingStore.getState().recover() }, [])

  if (list.length === 0) return null

  async function run(id: string, task: () => Promise<void>) {
    setBusy(id)
    try { await task() }
    catch { toast('Não foi possível ler a gravação.') }
    finally { setBusy(null) }
  }

  const open = (meta: RecordingMeta) => run(meta.id, async () => {
    await useLogStore.getState().addLog(await buildFile(meta))
    // A lista de logs e o erro dela ficam acima, talvez fora da tela.
    toast(useLogStore.getState().lastError ?? 'Gravação adicionada aos logs.')
  })

  const exportFile = (meta: RecordingMeta) => run(meta.id, async () => {
    const prepared = ready.current?.id === meta.id ? ready.current.file : null
    const file = prepared ?? await buildFile(meta)
    const outcome = await shareFile(file, undefined, prepared !== null)
    ready.current = outcome === 'retry' ? { id: meta.id, file } : null
    if (outcome === 'retry') toast('Toque em Exportar de novo.')
  })

  return (
    <section aria-labelledby="recordings-title" className="flex flex-col gap-2">
      <h2 id="recordings-title" className="text-xs font-medium text-ink-secondary">Gravações</h2>
      {list.map(meta => (
        <div key={meta.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-gray-700 bg-gray-900 p-3">
          <div className="min-w-[8rem] flex-1">
            <p className="text-xs font-medium text-gray-200">{START.format(meta.startedAt)}</p>
            <p className="text-xs text-gray-500">{formatElapsed(meta.durationMs)} · {formatSize(meta.bytes)}</p>
          </div>
          {meta.id === activeId || !meta.closed ? (
            <span className="text-xs text-warning">gravando</span>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="secondary" disabled={busy !== null} onClick={() => open(meta)}>Abrir</Button>
              <Button variant="secondary" disabled={busy !== null} onClick={() => exportFile(meta)}>Exportar</Button>
              <Button variant="text" className="no-underline" disabled={busy !== null} aria-label="Excluir" onClick={() => setRemoving(meta)}>×</Button>
            </div>
          )}
        </div>
      ))}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          const meta = removing!
          setRemoving(null)
          useRecordingStore.getState().remove(meta.id).catch(() => toast('Não foi possível excluir a gravação.'))
        }}
        title="Excluir gravação"
        message={removing ? `A gravação de ${START.format(removing.startedAt)} será apagada deste aparelho. Um log já aberto a partir dela continua.` : ''}
        confirmLabel="Excluir"
      />
    </section>
  )
}
