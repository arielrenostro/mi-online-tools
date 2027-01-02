# Design

## Context

`#T03` has 16 integers: positions 1 to 8 are "Modo 1" and 9 to 16 are "Modo 2", in percent. The pedal
axis (0, 14, 28, 42, 57, 71, 85, 100 %) is fixed and not in the line; it was read on the official
software 2.0.37. Loose settings already share one source (`utils/mapSettings.ts`) for reference,
edit, read, write, import and export, and `CurveView` already accepts a fixed axis.

## Goals / Non-Goals

**Goals:** edit both curves with the existing curve and settings pieces.

**Non-Goals:** throttle type, idle, TPS and electronic throttle calibration (`#T01`, `#T02`, `#T04`);
the "Preencher" presets of the official software; choosing which mode the ECU uses.

## Decisions

- **One settings group `pedal` over the whole `#T03` line**, not one per mode: one undo history, one
  read and one write, as both curves are on one screen.
- **Two titled sections, one `CurveView` each, with a fixed axis.** A single table with two value
  columns and one graph would compare better, but needs a new component.
- **Own tab without item menu.** Two small curves stay on one screen (`design-system`); the throttle
  body will add sections later.
- **Blank is linear** (throttle equal to pedal), not zero: a zero curve would never open the throttle
  if written.
- **Integers 0 to 100 block writing; a descending curve only warns.**
- **Saved maps** get the group from their stored lines (`SETTINGS_VERSION` 7).

## Risks / Trade-offs

- [Reading and writing `#T03` was not observed with the official software] → capture them with the
  simulator before implementing.
- [The user says the ECU has a single mode, the official screen shows two] → both are edited and no
  screen says which one is in use.
- [A wrong curve changes how the car accelerates] → confirmation before writing and read back, as for
  the other settings; `#D04` stays separate.
