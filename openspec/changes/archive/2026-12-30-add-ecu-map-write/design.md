# Design

## Context

`mapStore` holds `originalMap` (imported or read values, axes, export base lines) and three editable
tables that share its axes. `ecuReadStore` merges a reading into `originalMap`, which resets the
edit of the tables read. `live/master/exchange.ts` already pauses the streaming and awaits the line
with the command's prefix. Internal rows are highest MAP first; `#F01` is the lowest MAP.

## Goals / Non-Goals

**Goals:** ECU and file references independent of the edit; write the edit to RAM and save to memory
with the existing queue.

**Non-Goals:** reading or comparing before writing, undo of ECU writes, flash baseline, conflicts,
automatic upload (E7).

## Decisions

### Three maps in the store
`fileMap` (what `originalMap` is today), `ecuMap` (same shape) and the edit, which gets its own axes
next to the existing editable tables. "The loaded map" everywhere else (corrections, run
compatibility, export, Início) means the edit. The selected source is a UI preference.

Alternative: keep one `originalMap` and swap its content when the source changes. Rejected: a reading
would still destroy the file reference and the export base.

### Reference maps
The file reference keeps today's import rules (`mergeImport`). A reading merges into `ecuMap`; when
the ECU axes differ from the ones stored there, the tables not read are dropped, because their points
no longer exist. The selection dialog of a reading is removed.

### Copying
Copies the tab's table (or all, from Arquivo) as one undo step. When the reference axes differ, the
axes come too and the confirmation says the other tables stay on the new axes. With a different
number of points the other tables cannot stay, and the confirmation says they are removed. Axis
changes are not undoable.

### Read and copy on the ECU screen
One action that reads everything, updates `ecuMap` and then applies "copy all". It confirms before
reading, and copies only a complete reading, so the edit never mixes new axes with old tables.

### Writing
A new `live/master/writeMap.ts` runs in the exchange queue: `#I20`, `#I21`, then the 16 lines of each
table. A line is confirmed when the echo has the same 16 numbers. A failed axis line stops before the
tables; a failed table line does not stop the others. Confirmed lines update `ecuMap`, so the ECU
reference shows what the ECU has.

Alternative: write only the tables, not the axes. Rejected: the values would land on other RPM/MAP
points than the ones on screen.

### Saving to memory
`#D04` in the same queue, awaiting a line with that prefix. Without it the app says the save was not
confirmed. Android does not wait; whether the real ECU echoes is unverified.

### Persistence
The `map` entry becomes `{ fileMap, ecuMap, edit }`. The old shape is split on restore: tables with a
file origin go to `fileMap`, with an ECU origin to `ecuMap`, and the edited values and axes to the
edit.

## Risks / Trade-offs

- [Axis writes and `#D04` echo were never tried on a real ECU] → timeouts as constants; test in the
  car, saving to memory only after the RAM write is checked.
- [Writing axes changes where the tables not written apply] → the confirmation says so.
- [A partial failure leaves the RAM mixed] → the failed lines are listed; writing again fixes it, and
  power-cycling the ECU before saving discards it.
- [A tab still running the previous version cannot read the new entry] → the PWA update reloads it.
