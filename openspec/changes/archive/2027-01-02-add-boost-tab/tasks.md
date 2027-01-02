# Tasks

## 1. Data

- [x] 1.1 Add the groups `boostTarget`, `boostRpm` and `boostControl` to `utils/mapSettings.ts` and
  `types/map.ts`, with conversions and validation of the delta spec; verify with tests on the sample
  lines and both samples of design.md, including the I gain change
- [x] 1.2 Add "Controle de boost" to the import selection and the Geral tab; verify with tests of a
  full file and of a file without `#G03`
- [x] 1.3 Raise `SETTINGS_VERSION` and give saved maps the new groups in
  `persistence/mapMigration.ts`; verify with a test of a map saved at version 4
- [x] 1.4 Add `#X08`, `#X09`, `#X10` and `#G03` to `#G08` of the sample map to
  `live/simulator/demoMap.csv`; verify with tests of read, write and read back of the three groups,
  keeping the gear speeds of `#G02`

## 2. Screens

- [x] 2.1 Add the "Boost" tab, its subject items, routes, thumbnails and undo shortcut; verify with
  the `subjects` tests and in the running app with nothing loaded
- [x] 2.2 Build "Pressão alvo" (table, chart, reference section, overboost fields); verify with a
  component test and in the app, wide and 360 px
- [x] 2.3 Build "Por rotação"; verify with tests and in the app
- [x] 2.4 Build "Controle"; verify with a component test and in the app

## 3. Documentation

- [x] 3.1 Update `.claude/skills/master-injection/mapa-csv.md` with the mapping of design.md, and
  `SKILL.md` with what worked in full control (End, Shift+Home to replace a field) and the crash with
  I gain 0; verify against design.md
- [x] 3.2 Add `mapa-boost` to the spec index of `CLAUDE.md`; run the frontend tests, build and
  `openspec validate add-boost-tab`; all pass
