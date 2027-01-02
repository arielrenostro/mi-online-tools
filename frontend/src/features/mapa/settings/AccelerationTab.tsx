import { FIELD, toRaw, toShown } from '@/utils/mapSettings'
import type { SettingsValues } from '@/types/map'
import { DragChart, type Draft, type Point } from './DragChart'
import { SettingsField } from './SettingsField'
import { Block, SettingsTab } from './SettingsTab'
import { useSettings, type Settings } from './useSettings'

interface RampProps {
  settings: Settings
  title:    string
  unit:     string
  start:    string
  end:      string
  max:      number
  step:     number
}

/** 100% até o início, em linha reta até 0% no fim. */
function Ramp({ settings, title, unit, start, end, max, step }: RampProps) {
  const keys = [start, end]
  const shownOf = (values: SettingsValues) => keys.map(k => toShown(FIELD[k], values[k]))
  const ramp = ([from, to]: number[]): Point[] => [[0, 100], [from, 100], [to, 0], [max, 0]]
  const shape = (draft: Draft | null) => {
    const points = shownOf(settings.values!)
    if (draft) points[draft.index] = draft.value
    return { line: ramp(points), handles: [[points[0], 100], [points[1], 0]] as Point[] }
  }
  return (
    <Block title={title}>
      {/* Os campos vêm antes do gráfico: à esquerda quando há largura, em cima quando não. */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex w-full flex-col gap-3 sm:w-auto">
          <SettingsField settings={settings} name={start} label="100% até" />
          <SettingsField settings={settings} name={end} label="0% a partir de" />
        </div>
        <div className="min-w-0 flex-1 basis-64">
          <DragChart
            title={`Fator (${title})`} xName={unit} yName="Fator (%)"
            xDomain={[0, max]} yDomain={[0, 100]} shape={shape} axis="x" step={step}
            refLine={settings.reference && ramp(shownOf(settings.reference))}
            disabled={!settings.editing}
            onCommit={(i, value) => settings.set(keys[i], toRaw(FIELD[keys[i]], value))}
          />
        </div>
      </div>
    </Block>
  )
}

export function AccelerationTab() {
  const settings = useSettings('acceleration')
  if (!settings.values) return null
  const rpmMax = Math.ceil(Math.max(7000, settings.values.rpmEnd * 1.1, (settings.reference?.rpmEnd ?? 0) * 1.1) / 1000) * 1000

  return (
    <SettingsTab group="acceleration" settings={settings}>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Ramp settings={settings} title="Rápida × RPM" unit="RPM" start="rpmStart" end="rpmEnd" max={rpmMax} step={50} />
        <Ramp settings={settings} title="Rápida × Ângulo TPS" unit="% TPS" start="tpsStart" end="tpsEnd" max={100} step={1} />
        <Block title="Enriquecimento">
          <SettingsField settings={settings} name="dtpsTrigger" />
          <SettingsField settings={settings} name="dtpsConst" />
          <SettingsField settings={settings} name="dtpsMax" />
        </Block>
        <Block title="Kick">
          <SettingsField settings={settings} name="kickPulses" />
          <SettingsField settings={settings} name="cyclePulses" />
          <SettingsField settings={settings} name="dtpsKick" />
        </Block>
      </div>
    </SettingsTab>
  )
}
