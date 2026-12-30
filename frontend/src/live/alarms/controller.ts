import type { TelemetryFeed } from '@/live/dashboard/feed'
import { createAlarmEngine, type ActiveAlarm } from './engine'
import { alarmLimits } from './limits'
import type { AlarmDef } from './model'
import type { AlarmSound } from './sound'

/** Sem quadro novo, as durações, a permanência e o silêncio ainda precisam andar. */
const TICK_MS = 250

interface Deps {
  alarms(): readonly AlarmDef[]
  silenceMs(): number
  /** A Master está transmitindo. */
  live(): boolean
  now(): number
  feed: TelemetryFeed
  sound: AlarmSound
  publish(state: { active: ActiveAlarm[]; soundBlocked: boolean }): void
}

export function createAlarmController({ alarms, silenceMs, live, now, feed, sound, publish }: Deps) {
  const engine = createAlarmEngine()
  let limitsOf: readonly AlarmDef[] | undefined
  let shown: { alarms: AlarmDef[]; key: string } = { alarms: [], key: '[]false' }

  /** `setLimits` e `setFlags` avisam o feed, que chama o tique de novo por dentro: por isso só mudam quando diferem. */
  function tick() {
    const defs = alarms()
    if (defs !== limitsOf) {
      limitsOf = defs
      feed.setLimits(alarmLimits(defs))
    }
    const active = engine.evaluate(defs, live() ? feed.values() : null, now())
    const flags = new Set(active.flatMap(a => a.alarm.conditions.map(c => c.signal)))
    const current = feed.flags()
    if (flags.size !== current.size || [...flags].some(signal => !current.has(signal))) feed.setFlags([...flags])

    const audible = active.find(a => a.alarm.sound)
    sound.play(audible ? { key: audible.alarm.id, severity: audible.alarm.severity } : null)

    const soundBlocked = sound.blocked()
    const key = JSON.stringify(active.map(a => [a.alarm.id, a.firedAt])) + soundBlocked
    if (key !== shown.key || active.some((a, i) => a.alarm !== shown.alarms[i])) {
      shown = { key, alarms: active.map(a => a.alarm) }
      publish({ active, soundBlocked })
    }
  }

  return {
    tick,
    silence(id: string) {
      engine.silence(id, now() + silenceMs())
      tick()
    },
    start() {
      const off = feed.subscribe(tick)
      const timer = setInterval(tick, TICK_MS)
      tick()
      return () => {
        off()
        clearInterval(timer)
        sound.play(null)
      }
    },
  }
}
