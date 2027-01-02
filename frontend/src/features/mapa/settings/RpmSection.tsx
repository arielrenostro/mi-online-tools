import { idleCltKey, idleRpmKey, IDLE_POINTS } from '@/utils/mapSettings'
import { CurveView } from './CurveView'
import { SettingsField } from './SettingsField'
import { Block, CurveSection } from './SettingsTab'
import type { Settings } from './useSettings'

const POINTS = Array.from({ length: IDLE_POINTS }, (_, i) => i)
const CLT_KEYS = POINTS.map(idleCltKey)
const RPM_KEYS = POINTS.map(idleRpmKey)
const rpmDomain = (rpms: number[]): [number, number] =>
  [Math.floor((Math.min(...rpms) * 0.7) / 100) * 100, Math.ceil((Math.max(...rpms) * 1.3) / 100) * 100 || 100]

export function RpmSection({ settings }: { settings: Settings }) {
  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Block title="Limites">
          <SettingsField settings={settings} name="shiftLight" />
          <SettingsField settings={settings} name="maxRpm" />
          <SettingsField settings={settings} name="maxRpmHyst" />
        </Block>
      </div>
      <CurveSection title="Rotação na Lenta × CLT">
        <CurveView
          settings={settings} title="Rotação na lenta por temperatura"
          xLabel="CLT (°C)" yLabel="RPM" yName="RPM"
          xKeys={CLT_KEYS} yKeys={RPM_KEYS} step={10} yDomain={rpmDomain}
        />
      </CurveSection>
    </>
  )
}
