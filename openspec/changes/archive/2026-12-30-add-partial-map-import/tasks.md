# Tasks

## 1. Model and file handling

- [x] 1.1 Make the three tables nullable and add `TableId` and `origins` in `types/map.ts`; verify `npx tsc --noEmit` lists only consumers handled by the tasks below
- [x] 1.2 Make `parsers/mapParser.ts` return the complete and incomplete tables found; verify new tests for a full file, a VE-only file, a missing row, a short row, no breakpoints and no table
- [x] 1.3 Make `utils/mapExporter.ts` skip tables that are not loaded and append rows absent from the base; verify new tests for both and that a full-file export is unchanged
- [x] 1.4 Add the breakpoint and selection rule as a pure function; verify tests for equal axes, different axes with partial and with full selection

## 2. Store and persistence

- [x] 2.1 Add `importTables` to `store/mapStore.ts`, keeping `loadMap` for the Home drop; verify tests that unselected tables keep values, history and origin, and that the base file changes only on a full replacement
- [x] 2.2 Make the per-table actions, `utils/mapInfo.ts` and `store/correctionStore.ts` accept absent tables; verify their tests, including a map with only ignition
- [x] 2.3 Add `cancel` to `utils/debounce.ts`, use it on import and clear, and persist origins in `persistence/mapPersistence.ts`; verify a test where a pending edit does not overwrite an import
- [x] 2.4 Migrate entries without origins in `persistence/sessionRestorer.ts`; verify tests for an older entry with edits and for a partial map

## 3. Screens

- [x] 3.1 Add the table selection dialog to the Arquivo tab, with the breakpoint and lost-edits messages; verify tests of the dialog view rules for "Choosing which tables to import" and "Breakpoints must match", and the dialog in the running app
- [x] 3.2 Show origin or "não carregada" per table in the Arquivo information; verify against the "Map information" scenarios
- [x] 3.3 Make `RequireMap` take the table, pass it from the three routes, and handle absent tables in the VE, Ignition, Lambda and correction views; verify a test of each notice text

## 4. Integration

- [x] 4.1 Run `npm test` and `npm run build` in `frontend/`; both pass
- [x] 4.2 In the running app, load a full file, import only VE from a second one, export and reload; verify values, origins and the exported lines

## 5. Selection buttons

- [x] 5.1 Replace the checkboxes with icon toggle buttons and add "Selecionar todos" and "Desmarcar todos"; verify the view tests and the dialog in the running app

## 6. Axes item and list layout

- [x] 6.1 Make the axes selectable, warn instead of block when only the values differ, and write the imported axes on export; verify the rule and store tests
- [x] 6.2 Implement the list layout in the dialog; verify in the running app at phone width
