# Proposal

## Why

The specs still describe the Ignition and Lambda tabs as locked, while the code already renders them.
Used for real, they fall short of the VE tab: dragging a chart point rounds a lambda to an integer,
the chart axis always reads "VE", the two tables do not share a selection, and a pasted `0,85` is
read as 0. This is delivery E2 of `specs/ecu-map-roadmap.md`.

## What Changes

- Ignition and Lambda are specified as unlocked, manual-editing tabs.
- Original and editable tables of both tabs share one selection, as in the VE tab.
- Chart dragging keeps decimals, and the chart axis names the table shown.
- Pasting accepts a comma as the decimal separator.
- The adjustment dialog's example value comes from the selected cell.
- The unused locked-tab pattern is removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `mapa-ignition`: unlocked.
- `mapa-lambda`: unlocked.
- `heatmap-editing`: comma decimals when pasting.
- `navigation-guards`: locked-tab pattern removed.

## Impact

`frontend/src`: `features/mapa/`, `components/{HeatmapTable,MapChart,MapWithChart,MapaTabLink}`,
`utils/mapEditOps.ts`. No new dependency and no data change.
