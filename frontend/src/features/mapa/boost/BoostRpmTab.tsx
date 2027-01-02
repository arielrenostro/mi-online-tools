/** A pressão por rotação (capability `mapa-boost`). */
import { RPM_CURVES } from '@/utils/mapSettings'
import { SettingsTab } from '../settings/SettingsTab'
import { useSettings } from '../settings/useSettings'
import { BoostCurve } from './BoostCurve'

export function BoostRpmTab() {
  const settings = useSettings('boostRpm')
  return (
    <SettingsTab group="boostRpm" settings={settings}>
      <BoostCurve settings={settings} curve={RPM_CURVES[0]} />
    </SettingsTab>
  )
}
