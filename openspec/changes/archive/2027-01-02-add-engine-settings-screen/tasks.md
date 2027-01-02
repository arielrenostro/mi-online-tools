# Tasks

## 1. Settings groups

- [x] 1.1 Add the groups `fuel`, `start`, `sensors` and `other` with their fields, lines and two-option
  validation to `utils/mapSettings.ts` and `types/map.ts`; verify with tests on the sample map values,
  pulse truncation, a value 2 in a two-option field and a write that keeps the other positions
- [x] 1.2 Check that import, export, read, write and copy cover the new groups; verify with tests that
  reading Combustível asks only `#X02` and changes only that group
- [x] 1.3 Complete missing groups of saved maps in `persistence/mapMigration.ts`; verify with tests for
  a map saved with two groups and edits

## 2. Screens

- [x] 2.1 Add the "Ajustes do motor" tab with section list and selector, routes, redirects, last
  section and undo shortcuts; move Ac. Rápida and Rotação into it; verify with tests of the
  redirects, last section and undo target
- [x] 2.2 Add the Combustível, Partida, Sensores and Outros sections with the two-option field and the
  −/+ buttons of 10 us on both pulses; verify with a render test of each
- [x] 2.3 Check the six sections in the running app on a wide and a 360 px screen, with the sample map

## 3. Documentation

- [x] 3.1 Update `mapa-csv.md` of the master-injection skill (positions confirmed by editing, "Ler no
  Dente" not saved) and verify it matches design.md
- [x] 3.2 Add `mapa-motor` to the spec index of `CLAUDE.md` and fix the texts of the touched
  capabilities that still call Ac. Rápida and Rotação tabs; verify with `grep` and `openspec validate`

## 4. Review adjustments

- [x] 4.1 Add "Semi Sequencial" (2) to Valor cilindro 1; verify with tests and the saved sample line
- [x] 4.2 Give every numeric settings field outside the idle table − and + buttons; verify with render
  tests of the steps and of zero
