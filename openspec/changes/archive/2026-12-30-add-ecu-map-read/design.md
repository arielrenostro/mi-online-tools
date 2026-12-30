# Design

## Context

`live/master/session.ts` handles the handshake, the frames and a 3 s stall watch that re-identifies
the ECU. `live/master/phase.ts` sends `#X02` while streaming stays on. The Android app stops
streaming (`#D00`), waits 150 ms, drains, runs the queued commands and sends `#D01` only when the
queue is empty (`ecu/StreamingGate.kt`, `ecu/DefaultEcuLink.kt`). Lines `#I20`, `#I21`, `#F01..16`,
`#I01..16` and `#A01..16` are the same as in the map CSV.

## Goals / Non-Goals

**Goals:** read per screen and all; one queue for every command; reuse the import rules.

**Non-Goals:** writing the map (E4), `#D04` (E5), comparing with flash, reading on connect.

## Decisions

### Exchange queue inside the Master session

A new `live/master/exchange.ts` holds a FIFO of batches. Running it: `#D00`, 150 ms, discard the
partial line, then for each command send and await a line starting with its prefix (3 s). `#D01` is
sent only when the queue is empty. The stall watch is suspended while the queue runs and restarted
after `#D01`. Link loss, disconnect or a silent ECU fail every pending command. The session stays
in `streaming` with a `busy` flag, so screens keep their values and the recording sees only a time
gap.

Alternative: send reads with streaming on and filter the answers. Rejected by the user: streaming
must pause, as on Android, and answers would interleave with frames.

### Reading reuses the file parser

The answered lines are joined into CSV text and given to `parseMapClient`, producing the same
`ParsedMapFile` an import produces, so breakpoint order, row order and completeness have one
implementation. A line without 16 integers counts as not answered. A table with a missing line is
reported as incomplete and not offered.

### Applying

`mergeImport` takes the origin to record: `{ kind: 'file', ... }` or `{ kind: 'ecu', readAt }`. The
selection dialog opens only when the ECU axes differ from the loaded ones or a read table has edits
(user's decision); otherwise everything read is applied.

### A map without a base file

With no map loaded, a reading becomes the base: `name` is `ECU` and `rawLines` holds the axis lines;
the exporter already appends the rows of the loaded tables. A base with no line other than axes and
tables is "partial", and exporting it warns that it is not a complete map file.

### Connecting from the Mapa screens

"Ler da ECU" opens the connection if it is off and waits for streaming. When a device still has to
be chosen or paired, the screen says so and links to the ECU screen; the read is not queued for
later.

## Risks / Trade-offs

- [Answer times over the ESP32 bridge and the 150 ms settle are unverified on a real ECU] → keep the
  timeouts as constants and test in the car before E4.
- [Streaming pauses for about 50 commands on "Ler tudo"] → show progress and keep the last values.
- [A recording running during a read has a gap] → accepted.
- [The phase inversion now pauses streaming] → it is the same stop the Android app makes.
