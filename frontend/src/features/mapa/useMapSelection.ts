import { useCallback, useEffect, useRef, useState } from 'react'
import { isInsideMapGrid } from '@/utils/mapGridSelection'
import type { Selection } from '@/utils/mapEditOps'

/**
 * Um cursor só para todas as tabelas de uma aba e seus gráficos. Vale só para a sessão; some com
 * Escape ou com um clique fora de todas as tabelas. A tabela editável registra seus atalhos em
 * `editKeyRef`; as somente leitura repassam as teclas por `delegateKey`.
 */
export function useMapSelection() {
  const [selection, setSelection] = useState<Selection>(null)
  const editKeyRef = useRef<((e: React.KeyboardEvent) => void) | null>(null)
  const delegateKey = useCallback((e: React.KeyboardEvent) => { editKeyRef.current?.(e) }, [])

  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (!isInsideMapGrid(e.target)) setSelection(null)
    }
    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [])

  return { selection, setSelection, editKeyRef, delegateKey }
}
