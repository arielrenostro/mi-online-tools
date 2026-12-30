import { useEffect } from 'react'
import { Icon } from '@/components/ui/Icon'
import { createAlarmController } from '@/live/alarms/controller'
import { createAlarmSound } from '@/live/alarms/sound'
import { alarmTitle } from '@/live/alarms/summary'
import { now } from '@/live/dashboard/clock'
import { liveFeed } from '@/live/dashboard/liveFeed'
import { useAlarmRuntimeStore } from '@/store/alarmRuntimeStore'
import { useAlarmStore } from '@/store/alarmStore'
import { useTelemetryStore } from '@/store/telemetryStore'
import { SEVERITY } from './SeverityIcon'

const sound = createAlarmSound()

// Fora do React, como a conexão: o silêncio e as contagens não dependem de qual tela está montada.
const controller = createAlarmController({
  alarms:    () => useAlarmStore.getState().alarms,
  silenceMs: () => useAlarmStore.getState().silenceSeconds * 1000,
  live:      () => {
    const { phase, noData } = useTelemetryStore.getState()
    return phase === 'streaming' && !noData
  },
  now,
  feed: liveFeed,
  sound,
  publish: state => useAlarmRuntimeStore.setState(state),
})

/** Os cartões dos alarmes disparados, sobre qualquer tela; sem alarme, não ocupa espaço. */
export function AlarmHost() {
  const active = useAlarmRuntimeStore(s => s.active)
  const soundBlocked = useAlarmRuntimeStore(s => s.soundBlocked)

  useEffect(() => {
    const stop = controller.start()
    // O navegador só libera o áudio dentro de um toque, e o iOS o suspende ao sair do app.
    const unlock = () => sound.unlock()
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return
      sound.unlock()
      controller.tick()
    }
    document.addEventListener('pointerdown', unlock, true)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      document.removeEventListener('pointerdown', unlock, true)
      document.removeEventListener('visibilitychange', onVisible)
      stop()
    }
  }, [])

  if (!active.length) return null

  return (
    // z-80: acima dos diálogos (50) e dos toasts (60), abaixo do diálogo de atualização (90).
    <div className="relative z-[80] h-0 flex-shrink-0">
      <div className="pointer-events-none absolute inset-x-0 top-0 flex max-h-[75dvh] flex-col gap-2 overflow-auto p-2">
        {active.map(({ alarm }) => (
          <div key={alarm.id} role="alert"
               className={`pointer-events-auto mx-auto flex w-full max-w-md flex-shrink-0 items-center gap-3 rounded-card p-3 shadow-2xl ${SEVERITY[alarm.severity].card}`}>
            <Icon name={SEVERITY[alarm.severity].icon} className="h-8 w-8" />
            <div className="min-w-0 flex-1">
              <p className="break-words text-lg font-semibold leading-tight">{alarm.description.trim() || alarmTitle(alarm)}</p>
              {soundBlocked && alarm.sound && <p className="text-sm">Toque para ativar o som</p>}
            </div>
            <button type="button" onClick={() => controller.silence(alarm.id)}
                    className="min-h-[48px] flex-shrink-0 rounded-control border-2 border-current px-3 text-sm font-semibold">
              Silenciar
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
