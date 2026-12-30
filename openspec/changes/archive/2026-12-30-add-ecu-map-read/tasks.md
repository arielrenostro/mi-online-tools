# Tasks

## 1. Exchange queue

- [x] 1.1 Add `live/master/exchange.ts` with the pause, batch, timeout and resume rules; verify tests ported from the Android batch cases, including link loss
- [x] 1.2 Wire it into the Master session, suspending the stall watch and exposing `busy`; verify session tests
- [x] 1.3 Move phase reading and inversion to the queue; verify the existing phase tests still hold

## 2. Reading

- [x] 2.1 Read axes and tables into a `ParsedMapFile`; verify tests for complete, partial and unanswered readings
- [x] 2.2 Make the simulator answer axis and table lines; verify a test reading VE with 18 lines
- [x] 2.3 Add the ECU origin and the direct-or-dialog rule; verify rule and store tests

## 3. Screens

- [x] 3.1 Add "Ler da ECU" to the three tabs and their notices, and "Ler tudo" to Arquivo, with progress and connection states; verify in the running app with the simulator
- [x] 3.2 Warn when exporting a map without a base file; verify a test and the running app

## 4. Verification

- [x] 4.1 Run `npm test` and `npm run build`; verify both pass
- [x] 4.2 With the simulator, read per tab and everything, with and without a loaded map; verify values, origins and the dialog
