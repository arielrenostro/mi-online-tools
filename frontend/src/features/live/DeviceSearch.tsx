import { Button } from '@/components/ui/Button'
import { ListRow } from '@/components/ui/ListRow'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { useLiveStore } from '@/store/liveStore'

export function DeviceSearch({ scanning }: { scanning: boolean }) {
  const devices  = useLiveStore(s => s.devices)
  const searched = useLiveStore(s => s.searched)
  const scan     = useLiveStore(s => s.scan)
  const connect  = useLiveStore(s => s.connect)
  const empty = devices.length === 0

  return (
    <section aria-label="Dispositivos" className="flex flex-col gap-3 rounded-card border border-surface-line bg-surface-elevated p-4">
      <div className="flex min-h-touch-dense items-center justify-between gap-3">
        <SectionHeader>Dispositivos</SectionHeader>
        {scanning ? (
          <p role="status" className="flex items-center gap-2 text-sm text-ink-secondary">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-600 border-t-accent" />
            Buscando…
          </p>
        ) : (
          <Button variant={empty ? 'primary' : 'secondary'} onClick={scan}>{searched || !empty ? 'Buscar de novo' : 'Buscar'}</Button>
        )}
      </div>
      {!scanning && empty && (
        <p className="text-sm text-ink-secondary">
          {searched ? 'Nenhum dispositivo encontrado.' : 'Toque em "Buscar" para encontrar a Master.'}
        </p>
      )}
      {!empty && (
        <ul className="flex flex-col gap-2">
          {devices.map(device => (
            <li key={device.address}>
              {/* A ponte só aceita `connect` em `idle`, ou seja, depois do fim da busca. */}
              <ListRow
                title={device.name || device.address}
                detail={device.name ? device.address : undefined}
                trailing={device.rssi !== undefined && <span className="flex-shrink-0 text-xs text-ink-label">{device.rssi} dBm</span>}
                disabled={scanning}
                onClick={() => connect(device.address)}
              />
            </li>
          ))}
        </ul>
      )}
      {scanning && !empty && <p className="text-xs text-ink-label">Aguarde o fim da busca para escolher.</p>}
    </section>
  )
}
