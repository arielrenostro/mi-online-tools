import { useMapStore } from '@/store/mapStore'
import { rpmColumns } from '@/utils/boost'

export function useRpmColumns() {
  // `#I20` lido só para exibir, quando um item de boost foi lido sem os mapas.
  const axis = useMapStore(s =>
    (s.axes ?? s.ecuMap)?.rpmBreakpoints ?? s.ecuSettings?.lines['#I20'] ?? s.fileMap?.rpmBreakpoints)
  return rpmColumns(axis)
}
