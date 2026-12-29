import { useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useLiveStore } from '@/store/liveStore'

const ACTIONS = {
  disconnect: {
    label:   'Desconectar',
    title:   'Desconectar da Master',
    message: 'A leitura para, os valores são limpos e a ponte não reconecta sozinha.',
  },
  forget: {
    label:   'Esquecer',
    title:   'Esquecer a Master',
    message: 'A leitura para, os valores são limpos e o pareamento é apagado. Será preciso parear de novo.',
  },
}

/** "Desconectar" e "Esquecer", sempre com confirmação: um toque sem querer no carro não derruba a leitura. */
export function LeaveButton({ action, className }: { action: keyof typeof ACTIONS; className: string }) {
  const run = useLiveStore(s => s[action])
  const [confirming, setConfirming] = useState(false)
  const { label, title, message } = ACTIONS[action]

  return (
    <>
      <button onClick={() => setConfirming(true)} className={className}>{label}</button>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => { setConfirming(false); run() }}
        title={title}
        message={message}
        confirmLabel={label}
      />
    </>
  )
}
