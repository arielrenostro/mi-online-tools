import { useCallback, useEffect, useState } from 'react'
import { createAutoHide } from '@/live/dashboard/autoHide'

/** Recolhimento da navegação: ligado só nos Painéis; fora deles tudo fica à vista. */
export function useAutoHideChrome(enabled: boolean) {
  const [hidden, setHidden] = useState(false)
  const [auto] = useState(() => createAutoHide(setHidden))

  useEffect(() => {
    if (!enabled) return
    auto.reveal()
    return auto.stop
  }, [enabled, auto])

  const reveal = useCallback(() => { if (enabled) auto.reveal() }, [enabled, auto])
  const keep = useCallback(() => { if (enabled) auto.keep() }, [enabled, auto])
  return { hidden: enabled && hidden, reveal, keep }
}
