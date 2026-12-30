import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Icon, type IconName } from '@/components/ui/Icon'
import { TextField } from '@/components/ui/TextField'
import { activeIndex, dashboardsFor } from '@/live/dashboard/defaults'
import type { DashboardDoc, Orientation } from '@/live/dashboard/model'
import { isOriginal, selectDashboards, useDashboardStore } from '@/store/dashboardStore'
import { useSessionStore } from '@/store/sessionStore'
import { useToastStore } from '@/store/toastStore'
import { editPath, MANAGE_PATH } from '@/utils/navigation'

const GROUPS: { orientation: Orientation; title: string }[] = [
  { orientation: 'PORTRAIT', title: 'Retrato' },
  { orientation: 'LANDSCAPE', title: 'Paisagem' },
]

function NameForm({ initial = '', submit, onSubmit, onCancel }: { initial?: string; submit: string; onSubmit(name: string): void; onCancel(): void }) {
  const [name, setName] = useState(initial)
  return (
    <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); onSubmit(name) }}>
      <TextField autoFocus aria-label="Nome do painel" placeholder="Nome do painel" value={name}
                 onChange={e => setName(e.target.value)} className="min-w-0 flex-1" />
      <Button type="submit">{submit}</Button>
      <Button variant="text" onClick={onCancel}>Cancelar</Button>
    </form>
  )
}

function Action({ icon, label, disabled, onClick }: { icon: IconName; label: string; disabled?: boolean; onClick(): void }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
            className="flex h-11 w-11 items-center justify-center text-ink-secondary hover:text-ink disabled:opacity-30">
      <Icon name={icon} />
    </button>
  )
}

/** A lista de painéis: criar, renomear, reordenar, apagar, restaurar um padrão e abrir o editor. */
export default function DashboardsPage() {
  const docs = useDashboardStore(selectDashboards)
  const active = useDashboardStore(s => s.active)
  const isRestoring = useSessionStore(s => s.isRestoring)
  const navigate = useNavigate()
  const location = useLocation()
  const [creating, setCreating] = useState<Orientation | undefined>(location.state?.create)
  const [renaming, setRenaming] = useState<string>()
  const [deleting, setDeleting] = useState<DashboardDoc>()
  const [restoring, setRestoring] = useState<Orientation>()
  const [replacing, setReplacing] = useState<DashboardDoc>()

  if (isRestoring) return <SessionRestoringSpinner />

  /** Fecha o formulário e esquece o pedido que veio dos Painéis, para "voltar" não o reabrir. */
  function closeCreate() {
    setCreating(undefined)
    if (location.state) navigate(MANAGE_PATH, { replace: true })
  }

  function create(name: string, orientation: Orientation) {
    const id = useDashboardStore.getState().create(name, orientation)
    closeCreate()
    if (selectDashboards(useDashboardStore.getState()).some(d => d.id === id)) navigate(editPath(id))
    else useToastStore.getState().show({ message: 'Não foi possível salvar' })
  }

  function restore(id: string) {
    setRestoring(undefined)
    setReplacing(undefined)
    if (renaming === id) setRenaming(undefined)
    if (!useDashboardStore.getState().restore(id)) useToastStore.getState().show({ message: 'Não foi possível salvar' })
  }

  /** Só pede confirmação quando há mudanças a perder. */
  function pickDefault(original: DashboardDoc) {
    const existing = docs.find(d => d.id === original.id)
    if (existing && !isOriginal(existing)) return setReplacing(existing)
    if (existing) useToastStore.getState().show({ message: `"${existing.name}" já está no original` })
    restore(original.id)
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 p-4">
      {GROUPS.map(({ orientation, title }) => {
        const group = dashboardsFor(orientation, docs)
        const current = activeIndex(group, active[orientation])
        return (
          <section key={orientation} aria-label={title} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-ink">{title}</h2>
            {group.map((doc, i) => (
              <div key={doc.id} aria-current={i === current ? 'true' : undefined}
                   className="rounded-control border border-surface-line bg-surface-elevated px-3 py-2 aria-[current]:border-accent">
                {renaming === doc.id ? (
                  <NameForm initial={doc.name} submit="Salvar" onCancel={() => setRenaming(undefined)}
                            onSubmit={name => { useDashboardStore.getState().rename(doc.id, name); setRenaming(undefined) }} />
                ) : (
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-sm text-ink">{doc.name}</span>
                    {i === current && <span className="text-xs text-accent">ativo</span>}
                  </p>
                )}
                <div className="flex items-center justify-end">
                  <Action icon="edit" label={`Editar ${doc.name}`} onClick={() => navigate(editPath(doc.id))} />
                  <Button variant="text" onClick={() => setRenaming(doc.id)}>Renomear</Button>
                  <span className="flex-1" />
                  <Action icon="up" label={`Subir ${doc.name}`} disabled={i === 0} onClick={() => useDashboardStore.getState().move(doc.id, -1)} />
                  <Action icon="down" label={`Descer ${doc.name}`} disabled={i === group.length - 1} onClick={() => useDashboardStore.getState().move(doc.id, 1)} />
                  <Action icon="trash" label={`Apagar ${doc.name}`} onClick={() => setDeleting(doc)} />
                </div>
              </div>
            ))}
            {creating === orientation
              ? <NameForm submit="Criar" onCancel={closeCreate} onSubmit={name => create(name, orientation)} />
              : <Button variant="secondary" onClick={() => setCreating(orientation)}>Novo painel</Button>}
            {restoring === orientation ? (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Painéis padrão">
                {dashboardsFor(orientation).map(original => (
                  <Button key={original.id} variant="secondary" onClick={() => pickDefault(original)}>{original.name}</Button>
                ))}
                <Button variant="text" onClick={() => setRestoring(undefined)}>Cancelar</Button>
              </div>
            ) : <Button variant="text" onClick={() => setRestoring(orientation)}>Restaurar padrão</Button>}
          </section>
        )
      })}
      <Dialog open={!!deleting} title="Apagar painel" message={`Apagar "${deleting?.name}"?`} confirmLabel="Apagar"
              onClose={() => setDeleting(undefined)}
              onConfirm={() => { useDashboardStore.getState().remove(deleting!.id); setDeleting(undefined) }} />
      <Dialog open={!!replacing} title="Restaurar padrão"
              message={`"${replacing?.name}" volta ao original e as suas mudanças nele são perdidas.`}
              confirmLabel="Restaurar" onClose={() => setReplacing(undefined)} onConfirm={() => restore(replacing!.id)} />
    </div>
  )
}
