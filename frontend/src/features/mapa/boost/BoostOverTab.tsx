/** Tudo do overboost: o percentual de cada marcha e a pressão por rotação (capability `mapa-boost`). */
import { TARGET_ROWS, gearOfRow } from '@/utils/boost'
import { GEAR_NAMES, RPM_CURVES, overboostKey } from '@/utils/mapSettings'
import { SettingsField } from '../settings/SettingsField'
import { Block, SettingsTab } from '../settings/SettingsTab'
import { useSettings } from '../settings/useSettings'
import { BoostCurve } from './BoostCurve'

export function BoostOverTab() {
  const settings = useSettings('boostOver')
  return (
    <SettingsTab group="boostOver" settings={settings}>
      <div className="max-w-md">
        <Block title="Overboost por marcha">
          {TARGET_ROWS.map((_, row) => {
            const gear = gearOfRow(row)
            return <SettingsField key={gear} settings={settings} name={overboostKey(gear)} label={GEAR_NAMES[gear]} />
          })}
        </Block>
      </div>
      <BoostCurve settings={settings} curve={RPM_CURVES[1]} />
    </SettingsTab>
  )
}
