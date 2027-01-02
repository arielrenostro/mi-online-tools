import { useEffect, useRef, useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Icon, type IconName } from '@/components/ui/Icon'
import { CSV_HEADER } from '@/live/recording/csv'
import type { RecordingMeta } from '@/live/recording/recorder'
import { formatDuration, formatSize, splitFileName } from '@/live/recording/view'
import { recordingStorage } from '@/persistence/recordingPersistence'
import { useLogStore } from '@/store/logStore'
import { useRecordingStore } from '@/store/recordingStore'
import { useToastStore } from '@/store/toastStore'
import { shareFile } from '@/utils/shareFile'

const toast = (message: string) => useToastStore.getState().show({ message })

async function buildFile(meta: RecordingMeta): Promise<File> {
  const chunks = await recordingStorage.readChunks(meta.id)
  return new File([`${CSV_HEADER}\n`, ...chunks], meta.filename, { type: 'text/csv' })
}

function IconAction({ icon, label, disabled, onClick }: { icon: IconName; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink-secondary hover:text-ink disabled:opacity-40">
      <Icon name={icon} />
    </button>
  )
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

  async function run(id: string, task: () => Promise<void>) {
    setBusy(id)
    try { await task() }
    catch { toast('Não foi possível ler a gravação.') }
    finally { setBusy(null) }
  }

  const open = (meta: RecordingMeta) => run(meta.id, async () => {
    await useLogStore.getState().addLog(await buildFile(meta))
    // A lista de logs fica acima, talvez fora da tela; o erro já é um toast.
    if (!useLogStore.getState().lastError) toast('Gravação adicionada aos logs.')
  })

  const exportFile = (meta: RecordingMeta) => run(meta.id, async () => {
    const prepared = ready.current?.id === meta.id ? ready.current.file : null
    const file = prepared ?? await buildFile(meta)
    const outcome = await shareFile(file, undefined, prepared !== null)
    ready.current = outcome === 'retry' ? { id: meta.id, file } : null
    if (outcome === 'retry') toast('Toque em compartilhar de novo.')
  })

  return (
    <section aria-labelledby="recordings-title" className="flex flex-col pb-4 pt-4">
      <h2 id="recordings-title" className="px-4 text-xs font-medium text-ink-secondary">Datalogs gravados</h2>
      {list.length === 0 && <p className="py-10 text-center text-sm text-ink-secondary">Nenhum datalog gravado ainda</p>}
      {list.map(meta => (
        <div key={meta.id} className="flex items-center gap-1 py-1 pl-4 pr-1">
          <div className="min-w-0 flex-1">
            <p className="flex text-sm text-ink">
              <span className="truncate">{splitFileName(meta.filename)[0]}</span>
              <span className="flex-shrink-0">{splitFileName(meta.filename)[1]}</span>
            </p>
            <p className="text-xs tabular-nums text-ink-secondary">{formatSize(meta.bytes)} · {formatDuration(meta.durationMs)}</p>
          </div>
          {meta.id === activeId || !meta.closed ? (
            <span className="pr-3 text-xs text-warning">gravando</span>
          ) : (
            <>
              <IconAction icon="chart" label="Abrir" disabled={busy !== null} onClick={() => open(meta)} />
              <IconAction icon="share" label="Compartilhar" disabled={busy !== null} onClick={() => exportFile(meta)} />
              <IconAction icon="trash" label="Apagar" disabled={busy !== null} onClick={() => setRemoving(meta)} />
            </>
          )}
        </div>
      ))}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          const meta = removing!
          setRemoving(null)
          useRecordingStore.getState().remove(meta.id).catch(() => toast('Não foi possível apagar o datalog.'))
        }}
        title="Apagar datalog?"
        message={removing ? `"${removing.filename}" será removido. Esta ação não pode ser desfeita.` : ''}
        confirmLabel="Apagar"
      />
    </section>
  )
}
