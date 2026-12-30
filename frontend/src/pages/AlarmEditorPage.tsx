import { useEffect, useRef, useState } from 'react'
import { Navigate, useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { Switch } from '@/components/Switch'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Icon } from '@/components/ui/Icon'
import { Select } from '@/components/ui/Select'
import { TextField } from '@/components/ui/TextField'
import { SEVERITY, SeverityIcon } from '@/features/live/alarms/SeverityIcon'
import { fromDraft, newCondition, toDraft, type AlarmDraft, type ConditionDraft } from '@/live/alarms/draft'
import { OPERATORS, type AlarmDef, type Operator, type Severity } from '@/live/alarms/model'
import { newId } from '@/live/dashboard/collection'
import { DISPLAY_SIGNAL_DEFS, getSignalDef } from '@/signals/signalRegistry'
import { useAlarmStore } from '@/store/alarmStore'
import { useSessionStore } from '@/store/sessionStore'
import { useToastStore } from '@/store/toastStore'
import { ALARMS_PATH, NEW_ALARM } from '@/utils/navigation'

const findAlarm = (id: string) => useAlarmStore.getState().alarms.find(a => a.id === id)
const label = 'flex flex-col gap-1 text-xs text-ink-secondary'

export default function AlarmEditorPage() {
  const { id = '' } = useParams()
  const isRestoring = useSessionStore(s => s.isRestoring)
  // Antes da restauração a lista ainda está vazia.
  return isRestoring ? <SessionRestoringSpinner /> : <Loader key={id} id={id} />
}

function Loader({ id }: { id: string }) {
  const [original] = useState(() => findAlarm(id))
  if (!original && id !== NEW_ALARM) return <Navigate to={ALARMS_PATH} replace />
  return <Editor original={original} />
}

function ConditionFields({ condition, onChange, onRemove }: {
  condition: ConditionDraft
  onChange(next: ConditionDraft): void
  onRemove(): void
}) {
  const unit = getSignalDef(condition.signal)?.unit
  const known = !condition.signal || getSignalDef(condition.signal)
  return (
    <div className="flex flex-col gap-2 rounded-control border border-surface-line p-3">
      <div className="flex items-center gap-2">
        <Select aria-label="Sinal" value={condition.signal} onChange={e => onChange({ ...condition, signal: e.target.value })}>
          {!condition.signal && <option value="">Escolher sinal…</option>}
          {!known && <option value={condition.signal}>{condition.signal}</option>}
          {DISPLAY_SIGNAL_DEFS.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
        </Select>
        <button type="button" aria-label="Remover condição" onClick={onRemove}
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink-secondary hover:text-ink">
          <Icon name="trash" />
        </button>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-24 flex-shrink-0">
          <Select aria-label="Operador" value={condition.operator} onChange={e => onChange({ ...condition, operator: e.target.value as Operator })}>
            {OPERATORS.map(o => <option key={o} value={o}>{o}</option>)}
          </Select>
        </div>
        {/* `text`: o teclado decimal do iPhone não tem o sinal de menos, e há sinais negativos. */}
        <TextField aria-label="Valor" inputMode="text" placeholder="valor" value={condition.value}
                   onChange={e => onChange({ ...condition, value: e.target.value })} />
        {unit && <span className="flex-shrink-0 text-sm text-ink-label">{unit}</span>}
      </div>
    </div>
  )
}

function Editor({ original }: { original?: AlarmDef }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [initial] = useState(() => toDraft(original))
  const [draft, setDraft] = useState<AlarmDraft>(initial)
  const [error, setError] = useState<string>()
  const leaving = useRef(false)
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial)

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    !leaving.current && dirty && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function change(changes: Partial<AlarmDraft>) {
    setDraft({ ...draft, ...changes })
    setError(undefined)
  }

  function leave() {
    leaving.current = true
    if (location.key === 'default') navigate(ALARMS_PATH, { replace: true, state: location.state })
    else navigate(-1)
  }

  function save() {
    const result = fromDraft(draft, original?.id ?? newId('alarme'))
    if (typeof result === 'string') setError(result)
    else if (useAlarmStore.getState().save(result)) leave()
    else useToastStore.getState().show({ message: 'Não foi possível salvar' })
  }

  const setCondition = (index: number, next: ConditionDraft) =>
    change({ conditions: draft.conditions.map((c, i) => (i === index ? next : c)) })

  const toggle = (text: string, checked: boolean, onChange: (v: boolean) => void) => (
    <div className="flex items-center justify-between gap-3 text-sm text-ink">
      {text}
      <Switch label={text} checked={checked} onChange={onChange} />
    </div>
  )

  return (
    <div className="mx-auto flex max-w-md flex-col gap-4 p-3">
      {toggle('Ligado', draft.enabled, enabled => change({ enabled }))}
      <label className={label}>
        Nome (opcional)
        <TextField value={draft.name} onChange={e => change({ name: e.target.value })} />
      </label>
      <label className={label}>
        Texto do aviso (opcional)
        <TextField value={draft.description} onChange={e => change({ description: e.target.value })} />
      </label>
      <label className={label}>
        Severidade
        <span className="flex items-center gap-2">
          <SeverityIcon severity={draft.severity} />
          <Select value={draft.severity} onChange={e => change({ severity: e.target.value as Severity })}>
            {(Object.keys(SEVERITY) as Severity[]).map(s => <option key={s} value={s}>{SEVERITY[s].label}</option>)}
          </Select>
        </span>
      </label>
      {toggle('Tocar som', draft.sound, sound => change({ sound }))}
      <label className={label}>
        Duração mínima (s)
        <TextField inputMode="decimal" value={draft.duration} onChange={e => change({ duration: e.target.value })} />
      </label>

      <section aria-label="Condições" className="flex flex-col gap-2">
        <h2 className="text-sm font-medium text-ink">Condições{draft.conditions.length > 1 && ' (todas juntas)'}</h2>
        {draft.conditions.map((condition, i) => (
          // As condições não têm id; a posição basta porque os campos são todos controlados.
          <ConditionFields key={i} condition={condition} onChange={next => setCondition(i, next)}
                           onRemove={() => change({ conditions: draft.conditions.filter((_, j) => j !== i) })} />
        ))}
        <Button variant="secondary" onClick={() => change({ conditions: [...draft.conditions, newCondition()] })}>Adicionar condição</Button>
      </section>

      {error && <p role="alert" className="text-sm text-warning">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="text" onClick={leave}>Descartar</Button>
        <Button onClick={save}>Salvar</Button>
      </div>

      <Dialog open={blocker.state === 'blocked'} title="Descartar alterações?" message="As mudanças neste alarme ainda não foram salvas."
              confirmLabel="Descartar" onClose={() => blocker.reset?.()} onConfirm={() => blocker.proceed?.()} />
    </div>
  )
}
