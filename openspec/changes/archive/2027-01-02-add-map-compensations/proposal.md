# Proposal

## Why

The seven compensation curves of fuel and ignition still need the official software. The user wants
them beside the map they affect, and wants that way of showing tables and charts to be the project
standard.

## What Changes

- The "Eficiência Volumétrica" tab becomes "Combustível", and the "Combustível" section of "Ajustes
  do motor" becomes "Injeção".
- Combustível and Ignição get a menu with thumbnails: the main map and its compensation curves
  (column on wide screens, strip on narrow ones).
- Seven new editable curves: motor temperature, air temperature, start and dead time (fuel); motor
  temperature, air temperature and dwell × battery (ignition). They take part in import, copy, read,
  write, export and removal.
- Table actions and chart switches share one line over table and chart.
- New design-system standard for subjects with several items and for values with a chart.
- Screens that do not follow the standard are changed: "Rotação na Lenta × CLT" (vertical table,
  chart at the right or below, table actions, coloured values) and the ramps of "Ac. Rápida" (fields
  before the chart).

## Capabilities

### New Capabilities
- `mapa-compensacoes`: the item menu of Combustível and Ignição and the seven curves.

### Modified Capabilities
- `design-system`: the standard.
- `mapa-layout`: the menu and the tools line in the anatomy of a Mapa tab.
- `heatmap-editing`: the tools line of the tables.
- `mapa-ve`: tab name and item.
- `mapa-motor`: the section name.
- `mapa-rotacao`, `mapa-aceleracao`: follow the standard.
- `map-settings`: the seven lines and their validation.
- `mapa-arquivo`: tab name and compensation rows in Geral.
- `navigation-guards`: curve routes and prerequisites.
- `session-persistence`: new groups of saved maps and last item.
- `ecu-map-read`, `ecu-map-write`: the seven lines.

## Impact

`utils/mapSettings.ts`, `types/map.ts`, `types/ui.ts`, `utils/lastTab.ts`, `utils/undoTarget.ts`,
`persistence/mapMigration.ts`, `pages/MapaPage.tsx`, `App.tsx`, `components/MapWithChart/`,
`components/MapChart/`, `components/HeatmapTable.tsx`, `features/mapa/`, `live/simulator/`,
`tools/ecu-simulator/`, `CLAUDE.md` and the `master-injection` skill. No new dependency.

Built on top of `add-engine-settings-screen`, already implemented and archived.
