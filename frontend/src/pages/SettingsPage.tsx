import { ConstantsPanel } from '@/features/settings/ConstantsPanel'
import { WeightingPanel } from '@/features/settings/WeightingPanel'
import { SignalRangesPanel } from '@/features/settings/SignalRangesPanel'
import { GraphWindowPanel } from '@/features/settings/GraphWindowPanel'
import { RecordingPanel } from '@/features/settings/RecordingPanel'
import { AlarmPanel } from '@/features/settings/AlarmPanel'
import { useNavigate } from 'react-router-dom'
import { ListRow } from '@/components/ui/ListRow'
import { SHOWCASE_PATH } from '@/utils/navigation'
import { useSessionStore } from '@/store/sessionStore'
import { SessionRestoringSpinner } from '@/components/guards/SessionRestoringSpinner'

/**
 * Configurações: destino de topo, sem guard (não exige mapa nem log). Hospeda as Constantes que
 * alimentam os sinais VE Lambda Corrigido, Potência e Torque, a constante k do Ponderado da correção e a
 * faixa (mín/máx) dos eixos de cada sinal nos gráficos.
 */
export default function SettingsPage() {
  const isRestoring = useSessionStore(s => s.isRestoring)
  const navigate = useNavigate()
  if (isRestoring) return <SessionRestoringSpinner />

  return (
    <div className="max-w-2xl mx-auto px-6 py-6 flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-gray-100">Configurações</h1>
      <ConstantsPanel />
      <div className="border-t border-gray-800" />
      <WeightingPanel />
      <div className="border-t border-gray-800" />
      <SignalRangesPanel />
      <div className="border-t border-gray-800" />
      <GraphWindowPanel />
      <div className="border-t border-gray-800" />
      <RecordingPanel />
      <div className="border-t border-gray-800" />
      <AlarmPanel />
      <div className="border-t border-gray-800" />
      <ListRow title="Showcase de widgets" detail="Todos os instrumentos, com dados de demonstração" onClick={() => navigate(SHOWCASE_PATH)} />
      <p className="text-center text-xs text-gray-500">
        Versão {__APP_VERSION__} · Compilado em {new Date(__BUILD_TIME__).toLocaleString('pt-BR')}
      </p>
    </div>
  )
}
