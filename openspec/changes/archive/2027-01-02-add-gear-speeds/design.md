# Design

## Context

Loose settings are described in `utils/mapSettings.ts`; a group exists only with all its lines, and
writing reads each line twice and replaces only the group's positions.

`#G02` of the official sample map is `20;39;57;75;95;0;0;0;100;100;100;100;100;100;0;0`. The "Controle
boost" screen of the same map shows, from top to bottom, 0, 95, 75, 57, 39, 20 under "Vel @ 3000 RPM":
positions 1 to 6 reversed. The file was enough to identify them; the official software was not opened.

## Goals / Non-Goals

**Goals:** edit the six speeds with the behaviour every other field already has.

**Non-Goals:** boost control, overboost and the other positions of `#G02`; any rule between speeds;
using the speeds to derive the gear of a datalog.

## Decisions

- **"Outros" becomes "Câmbio"** (user's request): with the divisor and the gear speeds, the section is
  about the gearbox. Only the label changes; the group id `other` and `/mapa/motor/outros` stay, as in
  the rename of "Combustível" to "Injeção", so saved state and addresses keep working.
- **Same group as the divisor (`other`), now with two lines.** A separate group would give the Câmbio
  section two toolbars or two undo histories.
- **Gears listed 1ª to 6ª**, although the official screen puts the top gear first: the natural order,
  and the one of the file.
- **Plain non-negative integers, step 1.** 0 is what the sample has for the sixth gear of a five-speed
  map. No ordering check: the official software was not seen to require one.
- **Migration completes the saved group.** Saved maps already have `other` with the divisor only, so
  the current "add the missing group" rule is not enough. Each saved `other` (references and edit)
  gets the speeds from the `#G02` line its source keeps; without that line the group is dropped. The
  edit keeps its divisor and takes the speeds of the saved base file, or else of the ECU lines.
  Without this, writing an edited `other` would send a line with empty positions.
  `SETTINGS_VERSION` goes up.

## Risks / Trade-offs

- Position 6 and the 1:1 scale come from matching values, not from editing in the official software →
  `mapa-csv.md` records the certainty as "valores", not "confirmado por edição".
- `#G02` was never written to a real ECU → the existing read-twice and read-back rules apply.
- A saved map that came only from the ECU loses an unsaved divisor edit on migration → reading Câmbio
  again brings the group back.
- The `map-settings` delta repeats the table as `add-map-compensations` leaves it → archive that
  change first.
