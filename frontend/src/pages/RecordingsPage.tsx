import { CurrentRecording } from '@/features/recordings/CurrentRecording'
import { RecordingList } from '@/features/recordings/RecordingList'

export default function RecordingsPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <CurrentRecording />
      <RecordingList />
    </div>
  )
}
