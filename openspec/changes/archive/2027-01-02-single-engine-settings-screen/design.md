# Design

## Context

Each of the six sections (`utils/motorSections.ts`) is a route with its own `SettingsTab`, which
draws a `MapToolbar` for one group. `MapToolbar`, copy, read and write already accept a list of
groups; undo history (`settingsHistory`/`settingsFuture`) and the reference source
(`useSettings`, `utils/editBase.ts`) are per group. Screens open editable with no guard
(`Restored` in `App.tsx`).

## Goals / Non-Goals

**Goals:** one screen, one toolbar, same fields, graphs, validation and lines written.

**Non-Goals:** changing fields, units or groups; changing the curve items of Combustível and
Ignição or the Boost tab.

## Decisions

- **One toolbar with all six groups**, not one per block: `mapa-layout` asks for a single bar, and
  six bars would repeat the clutter the menu had.
- **One undo history for the screen.** Each entry keeps the previous values of the groups an action
  changed, so "Copiar referência" over six groups is one step. Curves and other groups keep their
  per-group history. Alternative rejected: keep per-group history plus a list of which group changed
  last; a copy would take up to six undos.
- **Keep the per-group fallback of the reference** (`groupBase`), and label a block that compares
  with the other source. Alternative rejected: one source with no fallback; such a block would start
  blank although values exist, and its zeros could be written.
- **Origin shown**: the most recent among the groups of the chosen source.
- **One titled section per former section**, each a grid of the current blocks: one column on narrow
  screens, more as width allows. A section with a single block (Partida) does not repeat the title in
  the block; the ramp graphs and the idle curve keep enough
  width for values at the left of the graph.
- **Keep the six groups** in the data model; only the screen changes.

## Risks / Trade-offs

- A write now carries every edited group → the confirmation already lists the groups by name.
- A long page on a phone → the toolbar stays visible while scrolling.
- Blank blocks can be edited and written with nothing loaded, as today per section → only settings
  with an edit are written.
- One invalid field blocks the write of all → the field is marked and the toast names its group.
