import { withDerived } from '@/live/master/liveValues'
import { useConstantsStore } from '@/store/constantsStore'
import { createFeed } from './feed'

/** A telemetria da Master. Quem escreve é a `liveStore`; zerada sempre que os dados param. */
export const liveFeed = createFeed(received => withDerived(received, useConstantsStore.getState().values))
