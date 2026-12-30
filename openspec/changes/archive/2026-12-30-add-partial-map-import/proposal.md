# Proposal

## Why

Importing a map CSV always replaces VE, ignition and lambda target together, and a file must carry
all three. The user wants to bring in only part of a map (for example only VE). This is delivery E1
of `specs/ecu-map-roadmap.md`, and the single map with a per-table origin it introduces is what the
later ECU reading builds on.

## What Changes

- Importing from the Arquivo tab asks which of the tables found in the file to bring in.
- A file with only some of the tables is accepted, together with its RPM and MAP breakpoints.
- The loaded map may hold only some tables; a screen whose table is absent says so.
- Each table records its origin (file and time), shown in the Arquivo tab.
- Importing some tables leaves the others, their edits and their undo history untouched.
- The RPM and MAP axes are an item of their own, selected by default.
- Different breakpoints only warn; a different number of them requires replacing axes and every table.
- A map saved by the current version is restored with every table attributed to its file.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `map-import-export`: tables are individually optional in import and export.
- `mapa-arquivo`: table selection on import, partial replacement, origin per table.
- `navigation-guards`: the map prerequisite is per table.
- `session-persistence`: table origins persist and older saved maps are migrated.

## Impact

- `frontend/src`: `types/map.ts`, `parsers/mapParser.ts`, `utils/mapExporter.ts`, `utils/mapInfo.ts`,
  `store/mapStore.ts`, `persistence/{db,mapPersistence,sessionRestorer}.ts`,
  `features/mapa/{arquivo,ve,ignition,lambda}`, `features/mapa/CorrectionSection.tsx`,
  `components/guards/RequireMap.tsx`.
- No new dependency and no IndexedDB version change.
- Correction runs are matched by breakpoints, which this change does not alter.
