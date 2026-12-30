import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import type { PairReply } from '@/live/ecuView'
import type { PairKind, PairRequestEvent } from '@/live/protocol'
import { SIM_PIN } from '@/live/simPin'
import { useLiveStore } from '@/store/liveStore'

const TEXT: Record<PairKind, string> = {
  confirm:         'O código abaixo é o mesmo no dispositivo?',
  passkey_display: 'Digite o código abaixo no dispositivo.',
  passkey_entry:   'Informe o número exibido pelo dispositivo.',
  pin:             'Informe o PIN do dispositivo.',
}

/** Um pedido de pareamento. O pai dá `key` por pedido, para o digitado sobreviver aos reenvios. */
export function PairingPanel({ request, reply }: { request: PairRequestEvent; reply: PairReply | null }) {
  const replyPairing = useLiveStore(s => s.replyPairing)
  const simulating   = useLiveStore(s => s.simulating)
  const [value, setValue] = useState('')
  const needsInput = request.kind === 'pin' || request.kind === 'passkey_entry'
  const fieldLabel = request.kind === 'pin' ? 'PIN' : 'Número'

  return (
    <form
      aria-label="Pareamento"
      className="flex flex-col gap-3 rounded-card border border-accent/60 bg-surface-elevated p-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (reply) return
        if (!needsInput) replyPairing(true)
        else if (value) replyPairing(true, value)
      }}
    >
      <p className="text-sm text-ink">{TEXT[request.kind]}</p>
      {request.code && <p className="text-center text-3xl tracking-widest text-ink">{request.code}</p>}
      {reply ? (
        <p role="status" className="flex items-center justify-center gap-2 py-2 text-sm text-ink-secondary">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-600 border-t-accent" />
          {reply === 'accepted' ? 'Pareando…' : 'Cancelando…'}
        </p>
      ) : needsInput && (
        <label className="flex flex-col gap-1 text-xs text-ink-secondary">
          {fieldLabel}
          <TextField
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            inputMode={request.kind === 'passkey_entry' ? 'numeric' : 'text'}
            maxLength={request.kind === 'passkey_entry' ? 6 : 16}
            className="text-center text-lg"
          />
          {simulating && <span>PIN do simulador: {SIM_PIN}</span>}
        </label>
      )}
      {reply !== 'refused' && (
        <div className="flex gap-2">
          {!reply && request.kind !== 'passkey_display' && (
            <Button type="submit" disabled={needsInput && !value} className="flex-1">
              {request.kind === 'confirm' ? 'É o mesmo' : 'Parear'}
            </Button>
          )}
          <Button variant="secondary" onClick={() => replyPairing(false)} className="flex-1">
            {request.kind === 'confirm' && !reply ? 'Recusar' : 'Cancelar'}
          </Button>
        </div>
      )}
    </form>
  )
}
