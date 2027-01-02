/** Ações do mapa: escolher a referência, copiar para a edição, gravar na ECU e salvar na memória. */
import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { useConnectionStatus } from '@/hooks/useConnectionStatus'
import { useEcuWriteStore } from '@/store/ecuWriteStore'
import { editTables, useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { TABLE_NAMES } from '@/utils/mapImport'
import { copyMessage, planCopy, SOURCE_NAMES } from '@/utils/mapReference'
import { GROUP_NAMES } from '@/utils/mapSettings'
import type { ReferenceSource, SettingsGroupId, TableId } from '@/types/map'

export function SourceToggle({ selected, available }: {
  selected: ReferenceSource | null
  available: Record<ReferenceSource, boolean>
}) {
  const choose = useUIStore(s => s.setReferenceSource)
  return (
    <div role="group" aria-label="Origem da referência" className="inline-flex overflow-hidden rounded-control border border-gray-700">
      {(['ecu', 'file'] as const).map(source => (
        <button
          key={source}
          type="button"
          aria-pressed={selected === source}
          disabled={!available[source]}
          onClick={() => choose(source)}
          className={`px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            selected === source ? 'bg-accent text-surface font-medium' : 'text-ink-secondary hover:text-ink'
          }`}
        >
          {SOURCE_NAMES[source]}
        </button>
      ))}
    </div>
  )
}

export function CopyToEditButton({ tables, groups = [], source, label = 'Copiar referência' }: {
  tables: TableId[]; groups?: SettingsGroupId[]; source: ReferenceSource | null; label?: string
}) {
  const [open, setOpen] = useState(false)
  const state = useMapStore()
  const ref = source === 'file' ? state.fileMap : source === 'ecu' ? state.ecuMap : null
  const settings = source === 'file' ? state.fileSettings : source === 'ecu' ? state.ecuSettings : null
  const copied = groups.filter(g => settings?.values[g])
  const plan = (ref && planCopy(state.axes, editTables(state), ref, tables))
    || { tables: [], changesAxes: false, resizes: false, moved: [], removed: [] }
  const something = plan.tables.length > 0 || copied.length > 0

  return (
    <>
      <Button variant="secondary" disabled={!something} onClick={() => setOpen(true)}>
        {/* No celular o nome encurta para a barra caber. */}
        {label === 'Copiar referência' ? <span>Copiar<span className="hidden sm:inline"> referência</span></span> : label}
      </Button>
      <ConfirmDialog
        open={open && something}
        onClose={() => setOpen(false)}
        onConfirm={() => { setOpen(false); if (source) void state.copyToEdit(source, tables, groups) }}
        title={label === 'Copiar referência' ? 'Copiar referência?' : 'Copiar para edição?'}
        message={source && something ? copyMessage(plan, source, copied) : ''}
        confirmLabel="Copiar"
        variant="default"
      />
    </>
  )
}

export function EcuWriteButtons({ tables, groups = [], label = 'Gravar na ECU', withSave = false }: {
  tables: TableId[]
  groups?: SettingsGroupId[]
  label?: string
  /** "Salvar na memória" só aparece na aba Geral. */
  withSave?: boolean
}) {
  const [confirm, setConfirm] = useState<'write' | 'save' | null>(null)
  const progress = useEcuWriteStore(s => s.progress)
  const saving   = useEcuWriteStore(s => s.saving)
  const connected = useConnectionStatus().state === 'connected'
  const state = useMapStore()
  const edited = tables.filter(id => editTables(state)[id])
  const editedGroups = groups.filter(g => state.editSettings[g])
  const busy = progress !== null || saving
  const names = edited.map(id => TABLE_NAMES[id]).join(', ')
  const groupNames = editedGroups.map(g => GROUP_NAMES[g]).join(', ')
  const message = [
    edited.length > 0 ? `${names} e os eixos RPM/MAP em edição serão gravados na RAM da ECU. Os eixos valem para todas as tabelas da ECU.` : '',
    editedGroups.length > 0 ? `Os ajustes de ${groupNames} serão gravados na RAM da ECU. O app lê as linhas antes e mantém os outros parâmetros.` : '',
  ].filter(Boolean).join(' ')

  return (
    <>
      <Button disabled={!connected || busy || edited.length + editedGroups.length === 0} onClick={() => setConfirm('write')}>
        {progress ? `Gravando… ${progress.done}/${progress.total}` : label}
      </Button>
      {withSave && (
        <Button variant="secondary" disabled={!connected || busy} onClick={() => setConfirm('save')}>
          {saving ? 'Salvando…' : 'Salvar na memória'}
        </Button>
      )}
      <ConfirmDialog
        open={confirm === 'write'}
        onClose={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); void useEcuWriteStore.getState().write(tables, groups) }}
        title="Gravar na ECU?"
        message={message}
        confirmLabel="Gravar"
        variant="default"
      />
      <ConfirmDialog
        open={confirm === 'save'}
        onClose={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); void useEcuWriteStore.getState().save() }}
        title="Salvar na memória da ECU?"
        message="Tudo o que está na RAM da ECU será salvo na memória, inclusive uma inversão de fase e outras alterações ainda não salvas."
        confirmLabel="Salvar"
      />
    </>
  )
}
