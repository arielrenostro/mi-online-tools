# Proposal

## Why

The app maps only acceleration and RPM control of the loose map settings. Fuel basics, start, sensors
and speed divisor still need the official software, and one tab per subject does not scale in the
Mapa tab bar.

## What Changes

- New "Ajustes do motor" tab in Mapa, with a list of sections (a selector on narrow screens):
  Combustível, Partida, Ac. Rápida, Rotação, Sensores and Outros.
- New editable settings:
  - Combustível: pulso base, ângulo de injeção, timer da bomba, cut off in and out.
  - Partida: pulso de partida, dwell adicional.
  - Sensores: offset de ignição, borda do sinal, valor cilindro 1.
  - Outros: divisor de velocidade.
- The new groups take part in import, copy, read, write, export and removal like the current ones.
- Ac. Rápida and Rotação move into the new tab. Their old addresses redirect.
- "Ler no Dente" is not offered: the map file does not store it.

## Capabilities

### New Capabilities
- `mapa-motor`: the "Ajustes do motor" tab, its section navigation and the Combustível, Partida,
  Sensores and Outros sections.

### Modified Capabilities
- `map-settings`: new fields and positions, and validation of two-option fields.
- `mapa-aceleracao`: becomes a section of "Ajustes do motor".
- `mapa-rotacao`: becomes a section of "Ajustes do motor".
- `mapa-arquivo`: tab order and the list of settings groups.
- `navigation-guards`: section routes, prerequisite and redirects.
- `session-persistence`: maps saved before this change get the new groups.
- `ecu-map-read`: lines read by each new section.

## Impact

`utils/mapSettings.ts`, `types/map.ts`, `types/ui.ts`, `utils/lastTab.ts`, `utils/undoTarget.ts`,
`persistence/mapMigration.ts`, `pages/MapaPage.tsx`, `App.tsx`, `features/mapa/settings/`,
`.claude/skills/master-injection/mapa-csv.md` and the spec index in `CLAUDE.md`. No new dependency.
