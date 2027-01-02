/** "Ajustes do motor": as seis seções numa tela só, com uma barra para todas (capability `mapa-motor`). */
import type { ReactNode } from 'react'
import { useMapStore } from '@/store/mapStore'
import { useUIStore } from '@/store/uiStore'
import { GROUP_NAMES, MOTOR_GROUP_IDS } from '@/utils/mapSettings'
import { SOURCE_NAMES } from '@/utils/mapReference'
import { screenReference } from '@/utils/screenReference'
import type { ReferenceSource, SettingsGroupId } from '@/types/map'
import { MapToolbar } from '../MapToolbar'
import { AccelerationSection } from './AccelerationSection'
import { FieldsSection, type FieldsGroup } from './FieldsSection'
import { RpmSection } from './RpmSection'
import { useSettings, type Settings } from './useSettings'

const fields = (group: FieldsGroup) => (settings: Settings) => <FieldsSection group={group} settings={settings} />

/** Na ordem das seções. */
const SECTIONS: Partial<Record<SettingsGroupId, (settings: Settings) => ReactNode>> = {
  fuel:         fields('fuel'),
  start:        fields('start'),
  acceleration: settings => <AccelerationSection settings={settings} />,
  rpm:          settings => <RpmSection settings={settings} />,
  sensors:      fields('sensors'),
  other:        fields('other'),
}

export function MotorSection({ group, toolbarSource }: { group: SettingsGroupId; toolbarSource: ReferenceSource | null }) {
  const settings = useSettings(group)

  return (
    <section aria-label={GROUP_NAMES[group]} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 border-b border-gray-700 pb-1">
        <h2 className="text-base font-semibold text-gray-100">{GROUP_NAMES[group]}</h2>
        {/* A seção que a origem da barra não tem compara com a outra, e diz qual. */}
        {settings.source && settings.source !== toolbarSource && (
          <span className="text-xs text-warning">Referência: {SOURCE_NAMES[settings.source]}</span>
        )}
      </div>
      {SECTIONS[group]!(settings)}
    </section>
  )
}

export function MotorPage() {
  const fileSettings = useMapStore(s => s.fileSettings)
  const ecuSettings  = useMapStore(s => s.ecuSettings)
  const preferred    = useUIStore(s => s.referenceSource)
  const canUndo      = useMapStore(s => s.motorHistory.length > 0)
  const canRedo      = useMapStore(s => s.motorFuture.length > 0)
  const { source, available, origin } = screenReference(MOTOR_GROUP_IDS, fileSettings, ecuSettings, preferred)

  return (
    <div className="mx-auto max-w-screen-xl">
      <MapToolbar
        groups={MOTOR_GROUP_IDS} source={source} available={available} origin={origin}
        canUndo={canUndo} canRedo={canRedo}
        onUndo={() => useMapStore.getState().undoMotor()} onRedo={() => useMapStore.getState().redoMotor()}
      />
      <div className="flex flex-col gap-6 px-3 py-4 sm:px-5">
        {MOTOR_GROUP_IDS.map(group => <MotorSection key={group} group={group} toolbarSource={source} />)}
      </div>
    </div>
  )
}
