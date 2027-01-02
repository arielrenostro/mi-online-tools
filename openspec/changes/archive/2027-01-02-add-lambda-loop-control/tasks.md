# Tasks

## 1. Commands

- [x] 1.1 Add `setLambdaLoop(open)` to `store/liveStore.ts` (`#D06` open, `#D05` close) over `master.exchange`; verify with a test that each sends its command, resolves `true` on echo and `false` without it
- [x] 1.2 Echo `#D05` and `#D06` in `simulatorTransport.ts`; verify with a case in `simulator.test.ts`

## 2. ECU screen

- [x] 2.1 Create the "Malha lambda" section in `features/live/` with both buttons, confirmation on open, "Enviando…" and result toasts; verify the scenarios of `live-lambda-loop` in the browser with the simulator
- [x] 2.2 Group "Fase" and "Malha lambda" in an "Ajustes na ECU" card in `EcuPage.tsx`; verify phase inversion still works and the layout holds on a narrow screen
- [x] 2.3 Add `live-lambda-loop` to the spec index in `CLAUDE.md`; verify the row is there

- [x] 2.4 Remove the "Copiar tudo para edição" button: delete `CopyFromEcuCard.tsx`, its use in `EcuPage.tsx` and `readAndCopy` in `ecuReadStore.ts`, and drop or adapt its tests in `ecuReadStore.test.ts`; verify the tests pass and no reference to either name is left

## 3. Integration

- [x] 3.1 Run the frontend tests and build, and `openspec validate add-lambda-loop-control --strict`; verify all pass

## Workflow follow-up

- On the real ECU, check that `#D05` and `#D06` are echoed with streaming paused.
- Archive the change after review.
