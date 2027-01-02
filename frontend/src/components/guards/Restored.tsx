/** Espera a sessão voltar: editar antes disso seria sobrescrito pelo que está salvo. */
import { useSessionStore } from '@/store/sessionStore'
import { SessionRestoringSpinner } from './SessionRestoringSpinner'

export function Restored({ children }: { children: React.ReactNode }) {
  const restoring = useSessionStore(s => s.isRestoring)
  return restoring ? <SessionRestoringSpinner /> : <>{children}</>
}
