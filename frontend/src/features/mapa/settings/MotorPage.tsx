/** "Ajustes do motor": a lista de seções (seletor em tela estreita) e a seção aberta. */
import { useEffect } from 'react'
import { Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useUIStore } from '@/store/uiStore'
import { GROUP_NAMES } from '@/utils/mapSettings'
import { resolveTab } from '@/utils/lastTab'
import {
  DEFAULT_MOTOR_SECTION, MOTOR_SECTION_IDS, MOTOR_SECTIONS, sectionFromPath,
} from '@/utils/motorSections'

export function MotorIndex() {
  const saved = useUIStore(s => s.motorSection)
  return <Navigate to={resolveTab(saved, MOTOR_SECTION_IDS, DEFAULT_MOTOR_SECTION)} replace />
}

export function MotorPage() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const setSection = useUIStore(s => s.setMotorSection)
  const section = sectionFromPath(pathname)

  // Lembra a seção para a aba reabrir nela.
  useEffect(() => { if (section) setSection(section) }, [section, setSection])

  return (
    <div className="flex min-h-full flex-col lg:flex-row">
      <div className="border-b border-gray-800 px-3 py-2 lg:hidden">
        <label className="flex items-center gap-2 text-sm text-gray-400">
          Seção
          <select
            className="min-h-touch-dense flex-1 rounded-control border border-gray-700 bg-surface-line px-2 text-ink"
            value={section ?? DEFAULT_MOTOR_SECTION}
            onChange={e => navigate(`/mapa/motor/${e.target.value}`)}
          >
            {MOTOR_SECTION_IDS.map(id => <option key={id} value={id}>{GROUP_NAMES[MOTOR_SECTIONS[id]]}</option>)}
          </select>
        </label>
      </div>
      <nav aria-label="Seções" className="sticky top-0 hidden w-44 shrink-0 flex-col self-start py-2 lg:flex">
        {MOTOR_SECTION_IDS.map(id => (
          <NavLink
            key={id}
            to={`/mapa/motor/${id}`}
            className={({ isActive }) => `border-l-2 px-4 py-2 text-sm ${
              isActive ? 'border-accent text-accent font-medium' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            {GROUP_NAMES[MOTOR_SECTIONS[id]]}
          </NavLink>
        ))}
      </nav>
      <div className="min-w-0 flex-1 lg:border-l lg:border-gray-800"><Outlet /></div>
    </div>
  )
}
