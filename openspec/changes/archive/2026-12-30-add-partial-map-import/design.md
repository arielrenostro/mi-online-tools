# Design

## Context

`MapModel` (`types/map.ts`) requires `cells`, `ignitionCells` and `lambdaCells`, and
`parsers/mapParser.ts` rejects a file missing any row. `utils/mapExporter.ts` rewrites table lines
inside `rawLines`, the imported file. `persistence/mapPersistence.ts` keeps one `current` entry, and
each table has its own debounced save that reads and rewrites that entry.

## Goals / Non-Goals

**Goals:** optional tables in the single map; a per-table origin that E3 can extend with "ECU".

**Non-Goals:** reading from the ECU; unlocking the Ignition and Lambda tabs (E2); importing single
rows or cells; interpolating a file onto different breakpoints.

## Decisions

### Optional tables in the same model

`cells`, `ignitionCells` and `lambdaCells` become `number[][] | null`, and the model gains
`origins: Partial<Record<TableId, TableOrigin>>` with `TableOrigin = { kind: 'file'; fileName: string;
importedAt: number }`. `TableId` is `'ve' | 'ignition' | 'lambda'`. `null` makes the compiler point at
every consumer. Alternative: one map per table. Rejected: breakpoints are shared and the user chose a
single map.

The store keeps its current editable/history fields per table. Renaming them into a keyed record
would touch every consumer for no behavior change.

### Parse, then apply

The parser returns the tables it found (and which are incomplete) without touching the store. A new
`importTables(parsed, selection)` action applies them. The selection dialog sits between the two.
`loadMap(file)` remains for the Home drop and imports everything the file offers, which only happens
with no map loaded.

### Base file for export

`rawLines` and `name` stay as the base file. The base changes only when an import replaces every
loaded table (including the first import); a partial import keeps it. This preserves the other lines
(`#I30`, `#T..`, `#X..`) of the user's main file. The exporter appends the rows of a loaded table that
has no lines in the base, in the parser's codes and ascending MAP order.

Alternative: take the other lines from the most recent file. Rejected: importing only VE would
silently swap every unrelated parameter of the exported map.

### Axes are a selectable item

The selection is a list of `'axes' | TableId`. Breakpoints that differ only in value never block: the
user imports at their own risk, with a warning naming the tables that end up on axes from another
source. A different number of breakpoints still blocks a mix, because the table would not fit the
axes without interpolation. When the axes come from a file that is not the base file, its `#I20` and
`#I21` lines replace the base's, so the export matches the map.

### Saving

An import writes the whole entry. Pending debounced cell saves are cancelled first
(`utils/debounce.ts` gains `cancel`), otherwise a late save puts the old values back.

### Migration

On restore, an entry without `origins` gets the three tables attributed to
`originalModel.name` and `savedAt`. No IndexedDB version change: only the entry's shape grows.

## Risks / Trade-offs

- [One extra tap on every import from the Arquivo tab] → every offered table starts selected.
- [A consumer still assumes all tables exist] → nullable types, checked by `tsc`.
- [An older app version opening a partial map would crash on a `null` table] → accepted; the PWA
  only moves forward.
- [Exported lines of a table that was not imported keep the base file's values] → stated in the spec;
  the Arquivo tab shows the table as not loaded.
