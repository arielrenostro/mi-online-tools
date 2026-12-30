import { useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PAINEIS_PATH } from '@/utils/navigation'

/**
 * Tela cheia dos Painéis. O modo é uma entrada a mais no histórico, assim o "voltar" do aparelho sai dele sem
 * mudar de tela. A API de tela cheia do navegador é um extra: sem ela, só a navegação do app some.
 */
export function useImmersive() {
  const location = useLocation()
  const navigate = useNavigate()
  const immersive = location.pathname === PAINEIS_PATH && location.state?.immersive === true

  const enter = useCallback(() => {
    void document.documentElement.requestFullscreen?.().catch(() => { /* sem suporte */ })
    navigate(PAINEIS_PATH, { state: { immersive: true } })
  }, [navigate])
  const exit = useCallback(() => navigate(-1), [navigate])

  // Um reload guarda o estado do histórico, mas não a tela cheia: começa sempre fora dela.
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current) return
    mounted.current = true
    if (immersive) navigate(PAINEIS_PATH, { replace: true, state: null })
  }, [immersive, navigate])

  useEffect(() => {
    if (!immersive) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') exit() }
    // O navegador sai da tela cheia por conta própria (Esc ou gesto): o modo acompanha.
    const onChange = () => { if (!document.fullscreenElement) exit() }
    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onChange)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onChange)
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    }
  }, [immersive, exit])

  return { immersive, enter, exit }
}
