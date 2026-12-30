import { Button } from '@/components/ui/Button'
import { ListRow } from '@/components/ui/ListRow'
import { useLiveStore } from '@/store/liveStore'

export function DeviceSearch() {
  const state    = useLiveStore(s => s.bridge?.state)
  const devices  = useLiveStore(s => s.devices)
  const searched = useLiveStore(s => s.searched)
  const scan     = useLiveStore(s => s.scan)
  const connect  = useLiveStore(s => s.connect)
  const scanning = state === 'scanning'

  return (
    <div className="flex flex-col gap-3">
      {scanning && (
        <p role="status" className="flex items-center justify-center gap-2 text-sm text-gray-400">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-600 border-t-accent" />
          Buscando…
        </p>
      )}
      {!scanning && searched && devices.length === 0 && (
        <p className="text-center text-sm text-gray-500">Nenhum dispositivo encontrado.</p>
      )}
      <ul className="flex flex-col gap-2">
        {devices.map(device => (
          <li key={device.address}>
            {/* A ponte só aceita `connect` em `idle`, ou seja, depois do fim da busca. */}
            <ListRow
              title={device.name || device.address}
              detail={device.name ? device.address : undefined}
              trailing={device.rssi !== undefined && <span className="flex-shrink-0 text-xs text-ink-label">{device.rssi} dBm</span>}
              disabled={state !== 'idle'}
              onClick={() => connect(device.address)}
            />
          </li>
        ))}
      </ul>
      <Button onClick={scan} disabled={state !== 'idle'}>{searched ? 'Buscar de novo' : 'Buscar'}</Button>
    </div>
  )
}
