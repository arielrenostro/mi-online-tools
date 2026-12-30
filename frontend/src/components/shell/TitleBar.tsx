import { Link, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { RecordingButton } from '@/features/recordings/RecordingButton'
import { RecordingMark } from '@/features/recordings/RecordingMark'
import { SimulatorMark } from '@/features/live/SimulatorMark'
import { ALARMS_PATH, MANAGE_PATH, PAINEIS_PATH, screenInfo } from '@/utils/navigation'

/** Onde a tela sem título (o editor de painel) escreve o nome e os controles. */
export const TITLE_SLOT_ID = 'title-slot'

export function TitleBar({ onFullscreen }: { onFullscreen: () => void }) {
  const { pathname, state } = useLocation()
  const { title, back } = screenInfo(pathname, state)

  return (
    // `sticky`: o iOS só não borra o topo se achar ali um elemento fixo ou sticky, opaco e de largura total.
    <header className="sticky top-0 z-10 flex h-11 flex-shrink-0 items-center gap-1 border-b border-surface-line bg-surface-elevated px-2 pt-[env(safe-area-inset-top)] box-content">
      {back && (
        <Link to={back} state={state} aria-label="Voltar" className="flex h-11 w-11 items-center justify-center text-ink-secondary hover:text-ink">
          <Icon name="back" />
        </Link>
      )}
      {title
        ? <h1 className={`min-w-0 flex-1 truncate text-base font-medium text-ink ${back ? '' : 'pl-2'}`}>{title}</h1>
        : <div id={TITLE_SLOT_ID} className="flex min-w-0 flex-1 items-center gap-1" />}
      <RecordingMark className="mr-2" />
      <SimulatorMark className="mr-2" />
      {pathname === PAINEIS_PATH && <RecordingButton />}
      {pathname === PAINEIS_PATH && (
        <Link to={ALARMS_PATH} state={{ from: PAINEIS_PATH }} aria-label="Alarmes" title="Alarmes" className="flex h-11 w-11 items-center justify-center text-accent">
          <Icon name="alarm" />
        </Link>
      )}
      {pathname === PAINEIS_PATH && (
        <Link to={MANAGE_PATH} aria-label="Editar painéis" className="flex h-11 w-11 items-center justify-center text-accent">
          <Icon name="edit" />
        </Link>
      )}
      {pathname === PAINEIS_PATH && (
        <button type="button" onClick={onFullscreen} aria-label="Tela cheia" className="flex h-11 w-11 items-center justify-center text-accent">
          <Icon name="fullscreen" />
        </button>
      )}
    </header>
  )
}
