/** "Acelerador": a resposta do pedal nos dois modos, numa tela com uma barra (capability `mapa-acelerador`). */
import { PEDAL_AXIS, PEDAL_MODES, pedalKey } from '@/utils/mapSettings'
import { CurveView } from '../settings/CurveView'
import { CurveSection, SettingsTab } from '../settings/SettingsTab'
import { useSettings } from '../settings/useSettings'

const KEYS = PEDAL_MODES.map((_, mode) => PEDAL_AXIS.map((_, i) => pedalKey(mode, i)))
/** Abertura de borboleta vai de 0 a 100%, qualquer que seja a curva. */
const domain = (): [number, number] => [0, 100]

export function AcceleratorPage() {
  const settings = useSettings('pedal')

  return (
    <SettingsTab group="pedal" settings={settings}>
      {PEDAL_MODES.map((mode, i) => (
        <CurveSection key={mode} title={`Resposta do pedal - ${mode}`}>
          <CurveView
            settings={settings} title={`Resposta do pedal - ${mode}`}
            xLabel="Pedal (%)" yLabel="Borboleta (%)" yName="Borboleta (%)"
            xValues={PEDAL_AXIS} yKeys={KEYS[i]} yDomain={domain}
          />
        </CurveSection>
      ))}
    </SettingsTab>
  )
}
