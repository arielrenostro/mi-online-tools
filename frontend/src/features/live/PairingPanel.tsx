import { useState } from 'react'
import { useLiveStore } from '@/store/liveStore'
import type { PairRequestEvent } from '@/live/protocol'

/** Um pedido de pareamento. O pai dá `key` por pedido, para o digitado sobreviver aos reenvios. */
export function PairingPanel({ request }: { request: PairRequestEvent }) {
  const replyPairing = useLiveStore(s => s.replyPairing)
  const [value, setValue] = useState('')
  const needsInput = request.kind === 'pin' || request.kind === 'passkey_entry'
  const text = {
    confirm:         'O código abaixo é o mesmo no dispositivo?',
    passkey_display: 'Digite o código abaixo no dispositivo.',
    passkey_entry:   'Informe o número exibido pelo dispositivo.',
    pin:             'Informe o PIN do dispositivo.',
  }[request.kind]

  return (
    <form
      className="rounded-xl border border-blue-700/60 bg-gray-900 p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!needsInput) replyPairing(true)
        else if (value) replyPairing(true, value)
      }}
    >
      <h2 className="font-semibold text-gray-100">Pareamento</h2>
      <p className="mt-1 text-sm text-gray-400">{text}</p>
      {request.code && <p className="mt-2 text-center text-3xl tracking-widest text-gray-100">{request.code}</p>}
      {needsInput && (
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          inputMode={request.kind === 'passkey_entry' ? 'numeric' : 'text'}
          maxLength={request.kind === 'passkey_entry' ? 6 : 16}
          aria-label="PIN"
          className="mt-3 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-center text-lg text-gray-100"
        />
      )}
      <div className="mt-3 flex gap-2">
        {request.kind !== 'passkey_display' && (
          <button type="submit" disabled={needsInput && !value}
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-40">
            {request.kind === 'confirm' ? 'É o mesmo' : 'Parear'}
          </button>
        )}
        <button type="button" onClick={() => replyPairing(false)}
                className="flex-1 rounded-lg border border-gray-600 py-2 text-sm text-gray-300 hover:border-gray-400">
          {request.kind === 'confirm' ? 'Recusar' : 'Cancelar'}
        </button>
      </div>
    </form>
  )
}
