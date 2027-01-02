# Tasks

## 1. Fields

- [x] 1.1 Add the six speed fields (`#G02`, 1 to 6, km/h, step 1) to the `other` group in
  `utils/mapSettings.ts`, with `#G02` in its lines; verify with tests on the sample map, a file without
  `#G02`, and a write that keeps positions 7 to 16
- [x] 1.2 Add `#G02` of the sample map to `live/simulator/demoMap.csv`, make `simulatorTransport.ts` answer and keep it (and check
  `tools/ecu-simulator` answers it); verify with a read, write and read back of Câmbio

## 2. Saved maps

- [x] 2.1 Complete saved `other` groups in `persistence/mapMigration.ts` and raise
  `SETTINGS_VERSION`; verify with tests of a file map with an edited divisor and of an ECU-only map

## 3. Screen and documentation

- [x] 3.0 Rename the "Outros" section to "Câmbio" (label and texts, same address); verify with the
  tests and `grep -w Outros` in `frontend/src`
- [x] 3.1 Add the block "Vel @ 3000 RPM" to Câmbio in `FieldsTab.tsx`; verify with its test and in the
  running app, wide and 360 px
- [x] 3.2 Update `.claude/skills/master-injection/mapa-csv.md` (`#G02` positions 1 to 6, certainty
  "valores", and the "Controle Boost" screen); verify the text against `design.md`
- [x] 3.3 Run the frontend tests, build and `openspec validate add-gear-speeds`; all pass
