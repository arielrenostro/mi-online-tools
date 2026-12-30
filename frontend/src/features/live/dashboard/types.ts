import type { TelemetryFeed } from '@/live/dashboard/feed'
import type { WidgetDoc } from '@/live/dashboard/model'

export interface WidgetProps { widget: WidgetDoc; feed: TelemetryFeed; active: boolean }
