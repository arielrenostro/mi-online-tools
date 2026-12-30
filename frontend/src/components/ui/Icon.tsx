const PATHS = {
  home:       'M3 11l9-8 9 8M5 9.5V20a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V9.5',
  telemetry:  'M3 12h4l3-8 4 16 3-8h4',
  maps:       'M4 4h16v16H4zM4 10h16M4 16h16M10 4v16M16 4v16',
  ecu:        'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  settings:   'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M16 4v4M8 10v4M18 16v4',
  back:       'M15 5l-7 7 7 7',
  chevron:    'M9 5l7 7-7 7',
  edit:       'M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16v4M13 7l4 4',
  up:         'M6 15l6-6 6 6',
  down:       'M6 9l6 6 6-6',
  fullscreen: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  gauge:      'M4 18a9 9 0 1116 0M12 15l4-5',
  chart:      'M4 20V10M10 20V4M16 20v-7M22 20H2',
  check:      'M5 13l4 4L19 7',
  share:      'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',
  trash:      'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  alert:      'M12 5v9M12 18h.01',
  warning:    'M12 4l9 16H3zM12 10v4M12 17h.01',
  alarm:      'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',
  record:     'M12 4a8 8 0 100 16 8 8 0 000-16zM12 9a3 3 0 100 6 3 3 0 000-6z',
  pause:      'M9 6v12M15 6v12',
  play:       'M8 5l11 7-11 7z',
  axes:       'M5 3v16h16M5 19l5-5M2.5 5.5L5 3l2.5 2.5M18.5 16.5L21 19l-2.5 2.5',
  drop:       'M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z',
  spark:      'M13 3L5 14h6l-1 7 8-11h-6z',
  lambda:     'M7 4h2.5l7.5 16M12 9.5L6 20',
  selectAll:  'M4 4h16v16H4zM8 12l3 3 5-6',
  selectNone: 'M4 4h16v16H4zM9 9l6 6M15 9l-6 6',
}

export type IconName = keyof typeof PATHS

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" className={`flex-shrink-0 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={PATHS[name]} />
    </svg>
  )
}
