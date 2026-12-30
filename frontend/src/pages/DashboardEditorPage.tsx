import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Navigate, useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { TITLE_SLOT_ID } from '@/components/shell/TitleBar'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Icon, type IconName } from '@/components/ui/Icon'
import { EditorPreview } from '@/features/live/dashboard/editor/EditorPreview'
import { GridSizeSheet } from '@/features/live/dashboard/editor/GridSizeSheet'
import { Sheet } from '@/features/live/dashboard/editor/Sheet'
import { SignalSheet } from '@/features/live/dashboard/editor/SignalSheet'
import { SizeSheet } from '@/features/live/dashboard/editor/SizeSheet'
import type { EditorStep } from '@/features/live/dashboard/editor/steps'
import { TypeSheet } from '@/features/live/dashboard/editor/TypeSheet'
import { WidgetOptionsScreen } from '@/features/live/dashboard/editor/WidgetOptionsScreen'
import { newId } from '@/live/dashboard/collection'
import { putWidget, removeWidget } from '@/live/dashboard/edit'
import type { DashboardDoc, WidgetDoc } from '@/live/dashboard/model'
import { newWidget } from '@/live/dashboard/options'
import { selectDashboards, useDashboardStore } from '@/store/dashboardStore'
import { useSessionStore } from '@/store/sessionStore'
import { useToastStore } from '@/store/toastStore'
import { MANAGE_PATH } from '@/utils/navigation'

const findDoc = (id: string) => selectDashboards(useDashboardStore.getState()).find(d => d.id === id)
const failed = () => useToastStore.getState().show({ message: 'Não foi possível salvar' })

/** Só ícone: em 360 px o nome do painel precisa caber ao lado, com as marcas de gravação e simulador. */
function BarButton({ icon, label, primary, onClick }: { icon: IconName; label: string; primary?: boolean; onClick(): void }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick}
            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-control ${primary ? 'bg-accent text-surface' : 'text-ink-secondary hover:text-ink'}`}>
      <Icon name={icon} />
    </button>
  )
}

export default function DashboardEditorPage() {
  const { id = '' } = useParams()
  const isRestoring = useSessionStore(s => s.isRestoring)
  // Antes da restauração a lista ainda é a dos padrões.
  return isRestoring ? <SessionRestoringSpinner /> : <Loader key={id} id={id} />
}

/** Guarda o painel como estava ao abrir: apagá-lo não pode trocar o editor por um redirecionamento. */
function Loader({ id }: { id: string }) {
  const [original] = useState(() => findDoc(id))
  return original ? <Editor original={original} /> : <Navigate to={MANAGE_PATH} replace />
}

function Editor({ original }: { original: DashboardDoc }) {
  const navigate = useNavigate()
  const location = useLocation()
  const step: EditorStep | undefined = location.state?.step
  const [doc, setDoc] = useState(original)
  const [pending, setPending] = useState<WidgetDoc>()
  const [highlighted, setHighlighted] = useState<string[]>([])
  const [confirming, setConfirming] = useState<'dashboard' | 'widget'>()
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const leaving = useRef(false)
  const dirty = JSON.stringify(doc) !== JSON.stringify(original)

  const open = useCallback((next: EditorStep) => navigate(location.pathname, { state: { step: next } }), [navigate, location.pathname])
  const advance = (next: EditorStep) => navigate(location.pathname, { replace: true, state: { step: next } })
  const close = () => navigate(-1)

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !leaving.current && dirty && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => { setSlot(document.getElementById(TITLE_SLOT_ID)) }, [])

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // Um reload guarda o passo no histórico, mas não o que estava sendo feito: volta ao editor.
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current) return
    mounted.current = true
    if (step) navigate(-1)
  }, [step, navigate])

  function leave() {
    leaving.current = true
    if (location.key === 'default') navigate(MANAGE_PATH, { replace: true })
    else navigate(-1)
  }

  function save() {
    if (useDashboardStore.getState().save(doc)) leave()
    else failed()
  }

  function deleteDashboard() {
    setConfirming(undefined)
    useDashboardStore.getState().remove(original.id)
    if (findDoc(original.id)) failed()
    else leave()
  }

  const target = step && 'id' in step ? doc.widgets.find(w => w.id === step.id) : undefined
  const adding = step?.kind === 'newSize' || step?.kind === 'signal' || step?.kind === 'newOptions'
  const shown = step?.kind === 'newSize' && pending ? putWidget(doc, { ...pending, signals: ['RPM'] }) : doc

  /** Com um passo aberto, o toque na prévia não troca de assunto; nas ações, desfaz a seleção. */
  function tap(next: EditorStep) {
    if (step?.kind === 'actions') close()
    else if (!step) { setConfirming(undefined); open(next) }
  }

  const applyNew = (widget: WidgetDoc) => { setDoc(putWidget(doc, widget)); close() }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {slot && createPortal(
        <>
          <h1 className="min-w-0 flex-1 truncate text-base font-medium text-ink">{original.name}</h1>
          {!step && (
            <>
              <BarButton icon="maps" label="Grade" onClick={() => open({ kind: 'grid' })} />
              <BarButton icon="trash" label="Apagar" onClick={() => setConfirming('dashboard')} />
              <BarButton icon="check" label="Salvar" onClick={save} primary />
            </>
          )}
        </>, slot)}

      <EditorPreview doc={shown} selected={adding ? pending?.id : target?.id} highlighted={step?.kind === 'grid' ? highlighted : []}
                     onCell={(col, row) => tap({ kind: 'type', col, row })}
                     onWidget={id => tap({ kind: 'actions', id })} />

      {step?.kind === 'grid' && <GridSizeSheet doc={doc} onChange={setDoc} onBlocked={setHighlighted} onClose={close} />}

      {step?.kind === 'type' && (
        <TypeSheet onBack={close} onPick={type => {
          setPending(newWidget(newId('widget'), type, step.col, step.row, []))
          advance({ kind: 'newSize' })
        }} />
      )}
      {step?.kind === 'newSize' && pending && (
        <SizeSheet doc={shown} widget={pending} onChange={setPending} onBack={close} onApply={() => advance({ kind: 'signal' })} />
      )}
      {step?.kind === 'signal' && pending && (
        <SignalSheet type={pending.type} onBack={close}
                     onPick={signals => { setPending({ ...pending, signals }); advance({ kind: 'newOptions' }) }} />
      )}
      {step?.kind === 'newOptions' && pending && <WidgetOptionsScreen widget={pending} onBack={close} onApply={applyNew} />}

      {step?.kind === 'actions' && target && (
        <Sheet title={target.signals.join(' e ')}>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" className="flex-1" onClick={() => advance({ kind: 'size', id: target.id })}>Editar tamanho</Button>
            <Button variant="secondary" className="flex-1" onClick={() => advance({ kind: 'options', id: target.id })}>Editar widget</Button>
            <Button variant="secondary" className="flex-1" onClick={() => setConfirming('widget')}>Remover</Button>
            <Button variant="text" className="flex-1" onClick={close}>Cancelar</Button>
          </div>
        </Sheet>
      )}
      {step?.kind === 'size' && target && (
        <SizeSheet doc={doc} widget={target} onChange={w => setDoc(putWidget(doc, w))} onBack={close} onApply={close} />
      )}
      {step?.kind === 'options' && target && <WidgetOptionsScreen widget={target} onBack={close} onApply={applyNew} />}

      <Dialog open={confirming === 'widget' && step?.kind === 'actions'} title="Remover widget" message="Remover este widget do painel?" confirmLabel="Remover"
              onClose={() => setConfirming(undefined)}
              onConfirm={() => { setConfirming(undefined); if (target) setDoc(removeWidget(doc, target.id)); close() }} />
      <Dialog open={confirming === 'dashboard'} title="Apagar painel" message={`Apagar "${original.name}"?`} confirmLabel="Apagar"
              onClose={() => setConfirming(undefined)} onConfirm={deleteDashboard} />
      <Dialog open={blocker.state === 'blocked'} title="Descartar alterações?" message="As mudanças neste painel ainda não foram salvas."
              confirmLabel="Descartar" onClose={() => blocker.reset?.()} onConfirm={() => blocker.proceed?.()} />
    </div>
  )
}
