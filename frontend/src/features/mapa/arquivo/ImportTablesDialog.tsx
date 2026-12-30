import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Icon, type IconName } from '@/components/ui/Icon'
import { importDialogView, type ImportItem } from '@/utils/mapImport'
import type { MapModel, ParsedMapFile, TableId } from '@/types/map'

interface Props {
  file:      ParsedMapFile
  current:   MapModel | null
  edited:    Record<TableId, boolean>
  onClose:   () => void
  onConfirm: (selection: ImportItem[]) => void
}

const ITEM_ICONS: Record<ImportItem, IconName> = { axes: 'axes', ve: 'drop', ignition: 'spark', lambda: 'lambda' }

function Notice({ tone, icon, children }: { tone: 'danger' | 'warning'; icon: IconName; children: string }) {
  return (
    <div role={tone === 'danger' ? 'alert' : undefined} className={`flex gap-3 rounded-control p-3 text-sm text-ink ${tone === 'danger' ? 'bg-danger/10' : 'bg-warning/10'}`}>
      <Icon name={icon} className={`h-5 w-5 ${tone === 'danger' ? 'text-danger' : 'text-warning'}`} />
      <p>{children}</p>
    </div>
  )
}

/** Escolha do que entra do arquivo (eixos e tabelas); nada muda antes de "Importar". */
export function ImportTablesDialog({ file, current, edited, onClose, onConfirm }: Props) {
  const [selection, setSelection] = useState<ImportItem[]>(() => ['axes', ...(Object.keys(file.tables) as TableId[])])
  const view = importDialogView(current, file, selection, edited)
  const fromEcu = file.source === 'ecu'
  const title = fromEcu ? 'Aplicar leitura da ECU' : 'Importar mapa'

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function toggle(id: ImportItem) {
    setSelection(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]))
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-card border border-gray-700 bg-gray-900 shadow-2xl">
        <div className="border-b border-gray-700 px-6 py-4">
          <h2 className="text-base font-semibold text-gray-100">{title}</h2>
          {!fromEcu && <p className="break-all text-xs text-gray-500">{file.name}</p>}
        </div>

        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto px-6 py-4">
          <div className="flex justify-between">
            <Button variant="text" className="whitespace-nowrap !px-0 !text-xs !no-underline" disabled={view.allSelected} onClick={() => setSelection(view.available)}>
              <Icon name="selectAll" className="h-4 w-4" />
              Selecionar todos
            </Button>
            <Button variant="text" className="whitespace-nowrap !px-0 !text-xs !no-underline" disabled={view.noneSelected} onClick={() => setSelection([])}>
              <Icon name="selectNone" className="h-4 w-4" />
              Desmarcar todos
            </Button>
          </div>

          {view.options.map(option => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.selected}
              disabled={!option.available || option.locked}
              onClick={() => toggle(option.id)}
              className={`flex min-h-touch-glance flex-shrink-0 items-center gap-4 rounded-control border-2 px-4 py-2 text-left transition-colors disabled:cursor-not-allowed ${
                option.selected  ? 'border-accent bg-accent/10'
                : option.required  ? 'border-danger'
                : option.available ? 'border-gray-700 hover:border-gray-500'
                : 'border-dashed border-gray-700'
              }`}
            >
              <Icon name={ITEM_ICONS[option.id]} className={`h-6 w-6 ${option.selected ? 'text-accent' : 'text-ink-secondary'}`} />
              <span className="min-w-0 flex-1">
                <span className={`block text-sm ${option.available ? 'text-ink' : 'text-ink-secondary'}`}>{option.label}</span>
                <span className="block text-xs text-ink-secondary">{option.status}</span>
              </span>
              {option.selected && <Icon name="check" className="h-5 w-5 text-accent" />}
            </button>
          ))}

          {view.blocked && <Notice tone="danger" icon="warning">{view.blocked}</Notice>}
          {view.warning && <Notice tone="warning" icon="warning">{view.warning}</Notice>}
          {view.lostEdits && <Notice tone="warning" icon="edit">{view.lostEdits}</Notice>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-700 px-6 py-4">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button disabled={!view.canConfirm} onClick={() => onConfirm(selection)}>{fromEcu ? 'Aplicar' : 'Importar'}</Button>
        </div>
      </div>
    </div>
  )
}
