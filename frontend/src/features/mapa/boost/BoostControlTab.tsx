/** Os ajustes da válvula de boost (capability `mapa-boost`). */
import { SettingsField } from '../settings/SettingsField'
import { Block, SettingsTab } from '../settings/SettingsTab'
import { useSettings } from '../settings/useSettings'

const VALVE = ['boostTps', 'valveFreq']
const GAINS = ['gainP', 'gainI', 'maxIAction']

export function BoostControlTab() {
  const settings = useSettings('boostControl')
  if (!settings.values) return null

  return (
    <SettingsTab group="boostControl" settings={settings}>
      {/* Duas colunas da mesma altura; numa só, a ordem é Segurança, Válvula, Ganhos. */}
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="flex flex-col gap-4">
          <Block title="Segurança">
            <SettingsField settings={settings} name="maxPressure" />
            <p className="text-xs text-gray-500">Ao atingir essa pressão, a válvula N75 abre 100%, por segurança.</p>
          </Block>
          <Block title="Válvula">
            {VALVE.map(name => <SettingsField key={name} settings={settings} name={name} />)}
          </Block>
        </div>
        <div className="grid [&>section]:h-full">
          <Block title="Ganhos do controle">
            {GAINS.map(name => <SettingsField key={name} settings={settings} name={name} />)}
          </Block>
        </div>
      </div>
    </SettingsTab>
  )
}
