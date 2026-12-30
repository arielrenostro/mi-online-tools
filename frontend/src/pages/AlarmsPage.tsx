import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'
import { Switch } from '@/components/Switch'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { Icon } from '@/components/ui/Icon'
import { SeverityIcon } from '@/features/live/alarms/SeverityIcon'
import type { AlarmDef } from '@/live/alarms/model'
import { alarmTitle } from '@/live/alarms/summary'
import { useAlarmStore } from '@/store/alarmStore'
import { useSessionStore } from '@/store/sessionStore'
import { useToastStore } from '@/store/toastStore'
import { alarmPath, NEW_ALARM } from '@/utils/navigation'

const failed = () => useToastStore.getState().show({ message: 'Não foi possível salvar' })

/** A lista de alarmes: ligar/desligar, apagar, criar e abrir o editor. */
export default function AlarmsPage() {
  const alarms = useAlarmStore(s => s.alarms)
  const isRestoring = useSessionStore(s => s.isRestoring)
  const navigate = useNavigate()
  // O editor repassa o estado: é ele que faz o "Voltar" da lista levar aos Painéis.
  const { state } = useLocation()
  const open = (id: string) => navigate(alarmPath(id), { state })
  const [deleting, setDeleting] = useState<AlarmDef>()

  if (isRestoring) return <SessionRestoringSpinner />

  const create = <Button onClick={() => open(NEW_ALARM)}>Novo alarme</Button>

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-3 p-4">
      {!alarms.length && (
        <EmptyState title="Nenhum alarme" description="Crie um alarme para ser avisado, na tela e por som, quando o motor passar de um limite.">
          {create}
        </EmptyState>
      )}
      {alarms.map(alarm => (
        <div key={alarm.id} className="flex min-h-touch-glance items-center gap-2 rounded-control border border-surface-line bg-surface-elevated pr-1">
          <button type="button" onClick={() => open(alarm.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 self-stretch px-3 py-2 text-left">
            <SeverityIcon severity={alarm.severity} />
            <span className="min-w-0 break-words text-sm text-ink">{alarmTitle(alarm)}</span>
          </button>
          <Switch label={`Ligar ${alarmTitle(alarm)}`} checked={alarm.enabled}
                  onChange={enabled => { if (!useAlarmStore.getState().setEnabled(alarm.id, enabled)) failed() }} />
          <button type="button" aria-label={`Apagar ${alarmTitle(alarm)}`} onClick={() => setDeleting(alarm)}
                  className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-ink-secondary hover:text-ink">
            <Icon name="trash" />
          </button>
        </div>
      ))}
      {alarms.length > 0 && create}
      <Dialog open={!!deleting} title="Apagar alarme" message={deleting ? `Apagar "${alarmTitle(deleting)}"?` : ''} confirmLabel="Apagar"
              onClose={() => setDeleting(undefined)}
              onConfirm={() => {
                if (deleting && !useAlarmStore.getState().remove(deleting.id)) failed()
                setDeleting(undefined)
              }} />
    </div>
  )
}
