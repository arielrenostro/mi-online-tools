# Design

## Context

The command queue (`live/master/exchange.ts`) already pauses streaming and matches an answer equal to
the command, as used for `#D04`. `master.exchange` rejects when the ECU is not streaming.
`mi-dashboard` sends `#D05`/`#D06` without pausing the stream and without waiting for the echo.

## Goals / Non-Goals

**Goals:** two one-shot commands with the echo as result; room for more adjustments on the ECU screen.

**Non-Goals:** showing or tracking the loop state, checking telemetry, warning about the mixture alarms,
keyboard shortcuts, saving to memory.

## Decisions

- **One store action over `master.exchange`**, `setLambdaLoop(open)` resolving `false` without echo, like
  `saveMemory`. A controller like the phase one is unnecessary: there is no state and no multi-step read.
- **"Sending" is a `lambdaSending` flag in the live store**, so leaving the screen and coming back
  while a command waits still shows it.
- **One card, two sections.** "Fase" keeps its title and behavior, so `live-phase` does not change.
- **Delete `readAndCopy` with the button**, since nothing else calls it; tests that used it as setup
  read and then copy.
- **No automatic retry.** The user decides whether to send again.

## Risks / Trade-offs

- [The ECU may not echo while streaming is stopped] -> the simulator cannot prove it; check on the real
  ECU before relying on the toast.
- [The user cannot see the current loop state here] -> accepted; the "Lambda Loop" signal is on the
  dashboards.
