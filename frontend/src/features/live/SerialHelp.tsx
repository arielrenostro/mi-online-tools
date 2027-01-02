import { useLiveStore } from '@/store/liveStore'

/** Ajuda do modo Serial: parear é com o sistema, escolher é com o app. */
export function SerialHelp({ allPortsOption }: { allPortsOption: boolean }) {
  const allPorts    = useLiveStore(s => s.allPorts)
  const setAllPorts = useLiveStore(s => s.setAllPorts)

  return (
    <div className="w-full rounded-xl border border-amber-700/60 bg-gray-900 p-4 text-left text-sm text-gray-300">
      <h2 className="font-semibold text-amber-400">Como conectar</h2>
      <ol className="mt-2 list-decimal space-y-2 pl-5">
        <li>Ligue a ignição e pareie a Master nas configurações de Bluetooth do aparelho.</li>
        <li>Volte aqui e toque em <strong className="text-gray-100">Escolher a Master</strong> (ou <strong className="text-gray-100">Conectar</strong>, se já autorizada).</li>
        <li>Feche outros apps que estejam conectados a ela: ela atende um de cada vez.</li>
      </ol>
      {allPortsOption && (
        <div className="mt-3 border-t border-surface-line pt-3">
          <p className="text-xs text-gray-400">Não apareceu na lista?</p>
          <label className="flex min-h-touch-dense cursor-pointer items-center gap-2">
            <input type="checkbox" checked={allPorts} onChange={e => setAllPorts(e.target.checked)} className="h-4 w-4 accent-accent" />
            Incluir todas as portas COM
          </label>
        </div>
      )}
    </div>
  )
}
