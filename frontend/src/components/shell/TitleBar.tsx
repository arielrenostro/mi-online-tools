import { Link, useLocation } from 'react-router-dom'
import { Icon } from '@/components/ui/Icon'
import { RecordingMark } from '@/features/recordings/RecordingMark'
import { SimulatorMark } from '@/features/live/SimulatorMark'
import { PAINEIS_PATH, screenInfo } from '@/utils/navigation'

export function TitleBar({ onFullscreen }: { onFullscreen: () => void }) {
  const { pathname } = useLocation()
  const { title, back } = screenInfo(pathname)

  return (
    <header className="flex h-11 flex-shrink-0 items-center gap-1 border-b border-surface-line bg-surface-elevated px-2 pt-[env(safe-area-inset-top)] box-content">
      {back && (
        <Link to={back} aria-label="Voltar" className="flex h-11 w-11 items-center justify-center text-ink-secondary hover:text-ink">
          <Icon name="back" />
        </Link>
      )}
      <h1 className={`min-w-0 flex-1 truncate text-base font-medium text-ink ${back ? '' : 'pl-2'}`}>{title}</h1>
      <RecordingMark className="mr-2" />
      <SimulatorMark className="mr-2" />
      {pathname === PAINEIS_PATH && (
        <button type="button" onClick={onFullscreen} aria-label="Tela cheia" className="flex h-11 w-11 items-center justify-center text-accent">
          <Icon name="fullscreen" />
        </button>
      )}
    </header>
  )
}
