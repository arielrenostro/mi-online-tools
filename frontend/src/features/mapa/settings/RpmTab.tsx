import { idleCltKey, idleRpmKey, IDLE_POINTS } from '@/utils/mapSettings'
import { CurveView } from './CurveView'
import { SettingsField } from './SettingsField'
import { Block, CurveSection, SettingsTab } from './SettingsTab'
import { useSettings } from './useSettings'

const POINTS = Array.from({ length: IDLE_POINTS }, (_, i) => i)
const CLT_KEYS = POINTS.map(idleCltKey)
const RPM_KEYS = POINTS.map(idleRpmKey)
const rpmDomain = (rpms: number[]): [number, number] =>
  [Math.floor((Math.min(...rpms) * 0.7) / 100) * 100, Math.ceil((Math.max(...rpms) * 1.3) / 100) * 100 || 100]

export function RpmTab() {
  const settings = useSettings('rpm')
  if (!settings.values) return null

  return (
    <SettingsTab group="rpm" settings={settings}>
      <Block title="Limites">
        <SettingsField settings={settings} name="shiftLight" />
        <SettingsField settings={settings} name="maxRpm" />
        <SettingsField settings={settings} name="maxRpmHyst" />
      </Block>
      <CurveSection title="Rotação na Lenta × CLT">
        <CurveView
          settings={settings} title="Rotação na lenta por temperatura"
          xLabel="CLT (°C)" yLabel="RPM" yName="RPM"
          xKeys={CLT_KEYS} yKeys={RPM_KEYS} step={10} yDomain={rpmDomain}
        />
      </CurveSection>
    </SettingsTab>
  )
}
