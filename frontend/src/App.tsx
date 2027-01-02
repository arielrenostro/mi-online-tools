import { createHashRouter, RouterProvider, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/shell/AppShell'
import { UpdateDialog } from '@/components/UpdateDialog'
import HomePage from '@/pages/HomePage'
import MapaPage from '@/pages/MapaPage'
import { Restored } from '@/components/guards/Restored'
import { AccelerationTab } from '@/features/mapa/settings/AccelerationTab'
import { RpmTab } from '@/features/mapa/settings/RpmTab'
import { FieldsTab } from '@/features/mapa/settings/FieldsTab'
import { MotorIndex, MotorPage } from '@/features/mapa/settings/MotorPage'
import { MOTOR_SECTION_IDS, MOTOR_SECTIONS, type MotorSection } from '@/utils/motorSections'
import { LastTabRedirect } from '@/components/LastTabRedirect'
import { CurveTab } from '@/features/mapa/settings/CurveTab'
import { SubjectPage } from '@/features/mapa/SubjectPage'
import { subjectItems } from '@/utils/subjects'
import { BoostTargetTab } from '@/features/mapa/boost/BoostTargetTab'
import { BoostRpmTab } from '@/features/mapa/boost/BoostRpmTab'
import { BoostOverTab } from '@/features/mapa/boost/BoostOverTab'
import { BoostControlTab } from '@/features/mapa/boost/BoostControlTab'
import { VETab } from '@/features/mapa/ve/VETab'
import { IgnitionTab } from '@/features/mapa/ignition/IgnitionTab'
import { LambdaTab } from '@/features/mapa/lambda/LambdaTab'
import { ArquivoTab } from '@/features/mapa/arquivo/ArquivoTab'
import SettingsPage from '@/pages/SettingsPage'
import ShowcasePage from '@/pages/ShowcasePage'
import TelemetryPage from '@/pages/TelemetryPage'
import PaineisPage from '@/pages/PaineisPage'
import RecordingsPage from '@/pages/RecordingsPage'
import AlarmsPage from '@/pages/AlarmsPage'
import AlarmEditorPage from '@/pages/AlarmEditorPage'
import DashboardsPage from '@/pages/DashboardsPage'
import DashboardEditorPage from '@/pages/DashboardEditorPage'
import EcuPage from '@/pages/EcuPage'

/** Elemento vazio de uma rota cujo conteúdo é desenhado fora do <Outlet/> (ver `DatalogPage`). */
function Nothing() { return null }

/** A `key` impede que o estado de uma seção passe para a outra. */
function motorSection(group: (typeof MOTOR_SECTIONS)[MotorSection]) {
  return (
    <Restored key={group}>
      {group === 'acceleration' ? <AccelerationTab /> : group === 'rpm' ? <RpmTab /> : <FieldsTab group={group} />}
    </Restored>
  )
}

/** O mapa em `/mapa/<assunto>` e cada curva abaixo dele; qualquer item abre, com ou sem mapa. */
function subjectRoute(subject: 've' | 'ignition', map: React.ReactNode) {
  return {
    path: subject,
    element: <SubjectPage subject={subject} />,
    children: [
      { index: true, element: <Restored>{map}</Restored> },
      ...subjectItems(subject).flatMap(({ path, curve }) => curve
        ? [{ path, element: <Restored key={curve}><CurveTab curve={curve} /></Restored> }]
        : []),
    ],
  }
}

const BOOST_TABS = { boostTarget: <BoostTargetTab />, boostRpm: <BoostRpmTab />, boostOver: <BoostOverTab />, boostControl: <BoostControlTab /> }

const boostRoute = {
  path: 'boost',
  element: <SubjectPage subject="boost" />,
  children: subjectItems('boost').map(({ path, boost }) => {
    const element = <Restored key={boost}>{BOOST_TABS[boost!]}</Restored>
    return path ? { path, element } : { index: true, element }
  }),
}

const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },

      {
        path: 'mapa',
        element: <MapaPage />,
        children: [
          { index: true, element: <LastTabRedirect section="mapa" /> },
          { path: 'arquivo',   element: <ArquivoTab /> },
          subjectRoute('ve', <VETab />),
          subjectRoute('ignition', <IgnitionTab />),
          { path: 'lambda',    element: <Restored><LambdaTab /></Restored> },
          boostRoute,
          {
            path: 'motor',
            element: <MotorPage />,
            children: [
              { index: true, element: <MotorIndex /> },
              ...MOTOR_SECTION_IDS.map(path => ({ path, element: motorSection(MOTOR_SECTIONS[path]) })),
            ],
          },
          // Endereços de quando eram abas.
          { path: 'aceleracao', element: <Navigate to="/mapa/motor/aceleracao" replace /> },
          { path: 'rotacao',    element: <Navigate to="/mapa/motor/rotacao" replace /> },
        ],
      },

      // Prefixo antigo da seção, mantido para favoritos e abas em cache.
      { path: 'tuning/*', element: <Navigate to="/mapa" replace /> },

      { path: 'settings', element: <SettingsPage /> },
      { path: 'settings/showcase', element: <ShowcasePage /> },

      { path: 'telemetria',         element: <TelemetryPage /> },
      { path: 'telemetria/paineis', element: <PaineisPage /> },
      { path: 'telemetria/paineis/gerenciar', element: <DashboardsPage /> },
      { path: 'telemetria/paineis/editar/:id', element: <DashboardEditorPage /> },
      { path: 'telemetria/gravacoes', element: <RecordingsPage /> },
      { path: 'telemetria/alarmes',   element: <AlarmsPage /> },
      { path: 'telemetria/alarmes/editar/:id', element: <AlarmEditorPage /> },
      { path: 'ecu',                element: <EcuPage /> },

      // Endereço antigo da seção "Ao vivo".
      { path: 'live', element: <Navigate to="/telemetria/paineis" replace /> },

      // A seção Datalog é renderizada pelo `AppShell` (`DatalogPage`), que a mantém montada ao sair
      // dela e resolve a aba pela rota; aqui ficam só os caminhos e o índice que reabre a última aba.
      {
        path: 'datalog',
        children: [
          { index: true, element: <LastTabRedirect section="datalog" /> },
          ...['logs', 'dashboard', 'charts', 'data', 'dyno', 'xy'].map(path => ({ path, element: <Nothing /> })),
        ],
      },
    ],
  },
])

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <UpdateDialog />
    </>
  )
}
