# Design

## Context

Loose settings are described in `utils/mapSettings.ts`: a group exists only with all its lines,
writing reads each line twice and replaces only the group's positions. Items with their own content
share a tab through `utils/subjects.ts` and `SubjectPage`.

The mapping was found on 2027-01-02 with the official software 2.0.37 connected to
`tools/ecu-simulator` loaded with `206-map.csv`: unique values were typed and the sent lines
compared. Two samples for `#X10`: 25 Hz, I 17, max I 111 sent `2;271;81;56;3265;171`; 5 Hz, I 7,
max I 900 sent `10;271;81;23;64286;171`.

- `#X10` positions 7 to 16 are not on the screen (365, 368, 373, 3, 383 match the fan temperatures).
- "Gravar" of that screen sends only `#X08`, `#X09`, `#X10`. `#G02` to `#G08` go only in "Gravar tudo
  no módulo".
- The official software crashes (division by zero) on writing with I gain 0.
- Its own limits seen when typing large values: P 500, I 1000, max I 1500.

From the user: the Master uses the lower of the gear target and the per RPM pressure, so 9999 means
the gear target applies; reaching "Max. Pressão" opens the N75 valve fully. How overboost acts is not
known.

## Goals / Non-Goals

**Goals:** recreate the "Controle Boost" screen with the behaviour of the other Mapa screens.

**Non-Goals:** gear speeds (they stay in Câmbio); overboost logic; marking capped targets; editing
the RPM axis; using boost values in datalog analysis.

## Decisions

- **Four settings groups**, one per item (`boostTarget`, `boostRpm`, `boostOver`, `boostControl`), so references,
  undo, read and write come from the existing settings machinery. One group for everything would give
  one toolbar to three screens.
- **"Boost" is a third subject** of `SUBJECTS`, with no main map: every item is a settings group.
- **Values are stored in file units**, as every group. Ganho I and Máx. Ação de I need a conversion
  that is not linear (rounding) and depends on another field: changing Ganho I patches positions 4 and
  5 in one undo step.
- **With I gain 0 (invalid) position 5 holds the displayed max I action**, so passing through 0 while
  typing does not lose it.
- **9999 is shown as a number.** A "sem limite" wording was built and dropped at the user's request.
- **The target table reuses the map tab blocks** (`ReferenceSection`, `EditableMapSection`,
  `useMapSelection`), which take an `AxisNames` describing gear rows. The chart got the same parameter.
  A chart of its own, as first built, lacked the map behaviours.
- **The per RPM curves reuse `CurveView`**, extended with a read-only axis.
- **Overboost has its own item** with the per gear percentage and the overboost pressure curve, by the
  user's choice, unlike the official screen.
- **RPM labels come from the loaded map axis.** Boost lines carry no axis, and reading settings reads
  none; without an axis the columns are numbered instead of inventing values.
- **The RPM axis read for display lives in the ECU reference lines** (`#I20`), where export and
  writing do not look; an ECU map or an edit axis wins over it.
- **`SETTINGS_VERSION` goes up** so saved maps get the new groups from the lines they keep.

## Risks / Trade-offs

- That the boost tables use the map RPM axis is assumed: the official screen showed 400 to 6800, the
  sample axis → confirm by changing the axis in a later test; only the labels depend on it.
- Large "Máx. Ação de I" with small I gain gives values above 65535 in position 5 (900 and 7 gave
  64286) → the app sends what the official software would; not tried on a real ECU.
- The frequency index 1 = 50 Hz is inferred from 2 = 25, 4 = 12,5 and 10 = 5.
- None of these lines was written to a real ECU → the read-twice and read-back rules apply.
