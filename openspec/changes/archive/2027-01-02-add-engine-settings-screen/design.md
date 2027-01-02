# Design

## Context

Settings groups already exist (`utils/mapSettings.ts`): each has its lines, fields, references, edit
and undo, and writing replaces only the group's positions of a line read from the ECU. The new fields
are more groups on the same mechanism.

Positions were found on 2027-01-02 in the official software 2.0.37, disconnected, by editing the
fields, saving to a new file and comparing with an unedited save:

| Field | Line, position | Screen to file | Test |
|---|---|---|---|
| Pulso base | `#X02`, 1 | ÷ 10 | 9400→9410 (941) |
| Pulso partida | `#X02`, 2 | ÷ 10 | 6700→6720 (672) |
| Ângulo de injeção | `#X02`, 3 | 1:1 | 6→17 |
| Timer da bomba | `#X02`, 4 | 1:1 (x 0,1 s) | 0→23 |
| Offset de ignição | `#X02`, 5 | 1:1 | 117→113 |
| Dwell adicional | `#X02`, 6 | 1:1 | 8000→8200 |
| Cut off in, out | `#X02`, 10 and 11 | 1:1 | 2000→2110, 1750→1660 |
| Valor cilindro 1 | `#X02`, 12 | 0 Negativo, 1 Positivo, 2 Semi Sequencial | changed alone |
| Divisor de velocidade | `#X02`, 13 | 1:1 | 1960→1970 |
| Borda do sinal | `#X05`, 16 | 0 Negativo, 1 Positivo | changed alone |

"Ler no Dente" was changed to 37 and no line changed; reopening a file did not reset it either.

## Goals / Non-Goals

**Goals:** the fields of the proposal, and a Mapa tab that takes more sections without a new tab.

**Non-Goals:** "Ler no Dente", "rpm kick <", strategy of the main maps, strobe and other screens of
the official software; new validation rules between fields (for example cut off in and out).

## Decisions

- **One group per section** (`fuel`, `start`, `sensors`, `other`, beside `acceleration` and `rpm`), so
  read, write, copy and undo act on what the screen shows. One group for all would write sensor values
  when the user only changed the base pulse.
- **One tab with sections**, routes `/mapa/motor/<section>`. Alternatives: four more tabs (10 in the
  bar) or two levels of tabs grouping the maps too (puts VE one level deeper).
- **Valor cilindro 1 is the engine phase** of `live-phase` (same position). Both stay: the ECU screen
  inverts it live, the section edits the map. No change in `live-phase`.
- **Pulse typed between steps** is truncated, as the official software does: 9405 us is saved as 940
  and 6707 us as 670, although its screen keeps the typed value. The file has no resolution below
  10 us. The pulses get −/+ buttons of 10 us, one file unit. Alternative rejected: showing the file
  value (940) so it steps by 1.
- **Saved maps** get the new groups from the lines already kept: the base file for the file reference
  and the lines read for the ECU reference. The edit gets none. The saved entry records
  `settingsVersion`, so this happens only for maps saved before it.
- **Last tab**: a saved `aceleracao` or `rotacao` falls back to the default tab.

- **Step of each field** lives in the field table, beside the scale. Cells of the idle table keep no
  buttons: they do not fit.
- **Semi Sequencial** (2) is only a map value: the ECU screen still shows "—" for it and offers no
  inversion, as `live-phase` already says.

## Risks / Trade-offs

- [Writing a map copied from a file can revert a phase inverted on the ECU screen, or change ignition
  offset and signal edge] → only edited groups are written, and Sensores is edited only after the
  user copies or imports it; writing keeps its confirmation.
- [Position checked only against one file and one software version] → other positions are preserved,
  and a write is confirmed by reading back.
