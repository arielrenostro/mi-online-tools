# Tasks

## 1. Confirm `#T03` on the official software

- [x] 1.1 With `tools/ecu-simulator`, capture what "Ler" and "Gravar" of "Acelerador e Lenta" send for `#T03`, and edit one value per mode to confirm positions; verify by recording the result in `mapa-csv.md` as confirmed (if it differs from design.md, stop and revise the change)

## 2. Settings group

- [x] 2.1 Add the `pedal` group (`#T03`), fields, validation and linear blank values in `utils/mapSettings.ts`, `types/` and `utils/blankMap.ts`; verify with unit tests for parse, patch, blank, range error and descending warning
- [x] 2.2 Complete saved maps with the group (`SETTINGS_VERSION` 7) in `persistence/mapMigration.ts`; verify with a migration test
- [x] 2.3 Include the group in import, export, "Copiar", "Ler tudo", "Gravar tudo", "Remover" and the Geral tab row; verify with tests of `map-settings` and `mapa-arquivo` scenarios
- [x] 2.4 Make the app simulator answer and keep `#T03`; verify with a simulator test of read and write

## 3. Screen

- [x] 3.1 Add the route and tab "Acelerador" with its toolbar, undo target and last-tab memory; verify with a navigation test
- [x] 3.2 Build the two curve sections with the fixed pedal axis and a 0 to 100 graph; verify with a component test of the `mapa-acelerador` scenarios
- [x] 3.3 Add `mapa-acelerador` to the spec index in `CLAUDE.md`; verify the row is there

## 4. Integration

- [x] 4.1 Run the frontend tests and build, then read, edit, write and export in the running app with the simulator, on a wide and a narrow screen; verify all pass
