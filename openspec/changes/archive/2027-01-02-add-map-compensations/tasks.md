# Tasks

## 1. Confirm the lines in the official software

- [x] 1.1 With `tools/ecu-simulator` or a file, edit each of the seven curves in the "Correções"
  sub-tabs and compare with an unedited save (`master-injection` skill): line, positions, scale and
  whether a value may be negative; verify that each curve changes only its own line
- [x] 1.2 Capture what "Gravar" sends on those sub-tabs, update `mapa-csv.md`, delete the
  communication logs, and correct `design.md` and the deltas if anything differs

## 2. Settings groups

- [x] 2.1 Add the seven groups with fields, scales and validation to `utils/mapSettings.ts` and
  `types/map.ts`, with ids that do not clash with the existing `fuel` and `start` groups; verify with tests on the sample map, a missing line, breakpoints out of order, a negative advance and a fractional voltage
- [x] 2.2 Cover import, export, copy, read, write and removal, and the two rows of Geral; verify with
  tests that reading a curve asks only its line and that writing changes only its line
- [x] 2.3 Complete the groups of saved maps in `persistence/mapMigration.ts`; verify with a test
- [x] 2.4 Answer and keep the seven lines in `live/simulator`; verify with a write and read back

## 3. Standard components

- [x] 3.1 Put table actions and chart switches on one line in `MapWithChart`, following the divider,
  each with its object when stacked; verify on VE, Ignição and Lambda at wide and 360 px
- [x] 3.2 Create the curve component (vertical coloured table, tools, draggable graph, reference);
  verify with tests of interpolation, keyboard, undo and dragging
- [x] 3.3 Create the item menu with thumbnails (column and strip); verify with a render test and that
  the current item is visible on 360 px

## 4. Screens

- [x] 4.1 Rename the tab to "Combustível", add the menu, routes, last item, guards and undo
  shortcuts; verify with tests of the routes, last item and undo target, and with `grep` for
  "Eficiência Volumétrica" in messages
- [x] 4.2 Rename the "Combustível" section of "Ajustes do motor" to "Injeção" (same address), in the
  section list, the group name, Geral and messages; verify with its tests and `grep`
- [x] 4.3 Add the seven curves; verify the sample map values on each
- [x] 4.4 Change "Rotação na Lenta × CLT" to the curve component; verify its tests and both widths
- [x] 4.5 Put the ramp fields of "Ac. Rápida" before the graph; verify both widths

## 5. Documentation

- [x] 5.1 Add the standard to `CLAUDE.md` (short paragraph pointing to `design-system`) and
  `mapa-compensacoes` to its spec index, and rename the section in the `mapa-motor` line
- [x] 5.2 Fix texts of other specs that still say "Eficiência Volumétrica" tab; verify with `grep` and
  `openspec validate add-map-compensations`
- [x] 5.3 Check every item in the running app on a wide and a 360 px screen, with the sample map
