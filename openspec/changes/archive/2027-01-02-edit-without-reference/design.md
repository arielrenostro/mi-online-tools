# Design

## Decisions

- **The edit is created by the first change**, in `mapStore`, from `utils/editBase.ts`, which the
  screens use to draw it. Creating it on opening a tab would make "Gravar na ECU" send tables the
  user never touched.
- **Start from the reference when there is one**, as the settings screens already showed it; blank
  only without a reference.
- **No guards**: `Restored` only waits for the session, so an early change is not overwritten.

## Risks / Trade-offs

- A blank map is not a runnable engine map (VE at 10 %) → writing still asks for confirmation.
- Undoing the first change leaves an edit equal to its starting point.
- Settings groups created from blank have no whole lines, so they export only with a base file or
  after the lines were read from the ECU; the app says so.
