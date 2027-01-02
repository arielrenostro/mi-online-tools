import { Navigate } from 'react-router-dom'
import { useUIStore } from '@/store/uiStore'
import {
  DATALOG_TABS, MAPA_TABS, DEFAULT_DATALOG_TAB, DEFAULT_MAPA_TAB, resolveTab,
} from '@/utils/lastTab'
import { isSubject, itemRoute } from '@/utils/subjects'

/**
 * Rota índice de uma seção (`/datalog`, `/mapa`): abre a última aba em que o usuário esteve nela
 * (ver `DatalogPage`/`MapaPage`, que a registram), ou a padrão se não houver nenhuma válida.
 */
export function LastTabRedirect({ section }: { section: 'datalog' | 'mapa' }) {
  const datalogTab = useUIStore(s => s.datalogTab)
  const mapaTab    = useUIStore(s => s.mapaTab)
  const veItem       = useUIStore(s => s.veItem)
  const ignitionItem = useUIStore(s => s.ignitionItem)
  const to = section === 'datalog'
    ? resolveTab(datalogTab, DATALOG_TABS, DEFAULT_DATALOG_TAB)
    : resolveTab(mapaTab, MAPA_TABS, DEFAULT_MAPA_TAB)
  // Combustível e Ignição reabrem no último item.
  if (section === 'mapa' && isSubject(to)) return <Navigate to={itemRoute(to, to === 've' ? veItem : ignitionItem)} replace />
  return <Navigate to={to} replace />
}
