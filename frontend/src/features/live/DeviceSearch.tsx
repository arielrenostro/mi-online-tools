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
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-600 border-t-blue-400" />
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
            <button onClick={() => connect(device.address)} disabled={state !== 'idle'}
                    className="flex w-full items-center justify-between gap-3 rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-left enabled:hover:border-blue-500 disabled:opacity-60">
              <span className="min-w-0">
                <span className="block truncate text-sm text-gray-100">{device.name || device.address}</span>
                {device.name && <span className="block text-xs text-gray-500">{device.address}</span>}
              </span>
              {device.rssi !== undefined && <span className="flex-shrink-0 text-xs text-gray-500">{device.rssi} dBm</span>}
            </button>
          </li>
        ))}
      </ul>
      <button onClick={scan} disabled={state !== 'idle'}
              className="rounded-xl bg-blue-600 py-3 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-40">
        {searched ? 'Buscar de novo' : 'Buscar'}
      </button>
    </div>
  )
}
