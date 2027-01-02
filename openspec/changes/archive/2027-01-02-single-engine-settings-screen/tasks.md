# Tasks

## 1. History

- [x] 1.1 Give the six engine groups one shared undo/redo history in `store/mapStore.ts`, with one
  entry per action including "Copiar referência"; verify with store tests of two blocks, of a copy,
  and of a curve keeping its own history
- [x] 1.2 Point the keyboard shortcut of `/mapa/motor` to it in `utils/undoTarget.ts` and
  `pages/MapaPage.tsx`; verify with `undoTarget.test.ts`

## 2. Screen

- [x] 2.1 Compose one screen with all blocks under their six section titles and one toolbar, with the most recent origin and the label of a
  block that compares with the other source; verify with component tests of a partial reference and
  of nothing loaded
- [x] 2.2 Replace the section routes in `App.tsx` with `/mapa/motor`, redirect the former addresses
  keeping it inside `Restored`; verify with tests and by opening
  `#/mapa/motor/sensores` with and without a map
- [x] 2.3 Remove `utils/motorSections.ts` and its test, and the `motorSection` preference; verify that
  a saved preference from before is ignored and that tests and build pass
- [x] 2.4 Check the screen in the running app, wide and at 360 px: read, copy, write two blocks with
  the simulator, undo, and write blocked by an invalid field

## 3. Documentation

- [x] 3.1 Update in `CLAUDE.md` the rows of `mapa-motor`, `mapa-aceleracao` and `mapa-rotacao` and the
  pattern "Assunto com vários itens" with the small settings rule, and the Purpose of those three
  specs; verify that `openspec validate single-engine-settings-screen` passes
