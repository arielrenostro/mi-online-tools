# Tasks

## 1. References and edit

- [x] 1.1 Split the store into file reference, ECU reference and edit with its own axes; import fills the edit only where empty. Verify with `mapStore.test.ts` cases of the `map-reference` spec.
- [x] 1.2 Persist the three maps and split the old entry on restore. Verify with `sessionRestorer.test.ts` for file-only, ECU-only and mixed saved maps.
- [x] 1.3 Make a reading update only the ECU reference and remove its dialog. Verify with `ecuReadStore.test.ts`.
- [x] 1.4 Point export, corrections, run compatibility, map info and Início at the edit. Verify with their existing tests adapted and an export test with changed axes.

## 2. Screens

- [x] 2.1 "Referência" section with the ECU/Arquivo choice, in the three map tabs. Verify in the browser with one and two sources.
- [x] 2.2 "Copiar para edição" replacing "Resetar", modified marks and hover against the reference, empty edit state and guards. Verify with store tests for axis cases and in the browser.
- [x] 2.3 Arquivo tab: information per map and "Copiar tudo para edição". Verify in the browser.
- [x] 2.4 Rename the "Arquivo" tab and the texts that point to it to "Geral". Verify in the browser.
- [x] 2.5 "Copiar tudo para edição" on the ECU screen. Verify with store tests for complete and incomplete readings and in the browser with the simulator.

## 3. Writing

- [x] 3.1 `writeMap.ts` and save to memory in the exchange queue, with echo checks and ECU reference update. Verify with tests for each scenario of `ecu-map-write`, including line order.
- [x] 3.2 Simulator stores written lines and echoes them and `#D04`. Verify with a write-then-read test.
- [x] 3.3 "Gravar na ECU" and "Salvar na memória" with confirmations in the map tabs and Arquivo. Verify in the browser with the simulator.

## 4. Integration

- [x] 4.1 Add the two capabilities to the spec index in `CLAUDE.md`, then run `npm test`, `npm run build` and `openspec validate add-ecu-map-write --strict`.
