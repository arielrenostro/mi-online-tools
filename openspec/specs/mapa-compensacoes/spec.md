# mapa-compensacoes Specification

## Purpose

The compensation curves of fuel and ignition, edited beside the map each one affects.

## Requirements

### Requirement: Items of Combustível and Ignição
Combustível SHALL have the items "Mapa VE", "Temp. motor", "Temp. ar", "Partida × motor" and "Tempo morto",
and Ignição the items "Mapa de ignição", "Temp. motor", "Temp. ar" and "Dwell × bateria", in that
order, in a menu that follows `design-system`. Each tab SHALL open the item last used, or its map.

#### Scenario: First visit
- **WHEN** the user opens Combustível for the first time
- **THEN** "Mapa VE" is shown and the menu has five items

#### Scenario: Coming back
- **WHEN** the user leaves "Temp. ar" of Ignição for Geral and opens Ignição again
- **THEN** "Temp. ar" is shown

### Requirement: Thumbnails
A thumbnail SHALL draw the edit of the item, or the shown reference when there is no edit.

#### Scenario: Editing a curve
- **WHEN** the user changes a value of a curve
- **THEN** its thumbnail changes

### Requirement: Curves
Each curve SHALL have 8 points of value and breakpoint, both editable:

| Item | Value | Breakpoint |
|---|---|---|
| Fuel "Temp. motor", "Partida × motor" | % | CLT in °C |
| Fuel "Temp. ar" | % | IAT in °C |
| "Tempo morto" | us | battery in V |
| Ignition "Temp. motor" | degrees | CLT in °C |
| Ignition "Temp. ar" | degrees | IAT in °C |
| "Dwell × bateria" | us | battery in V |

#### Scenario: Sample map
- **WHEN** the sample map is being edited and the user opens the fuel "Temp. motor"
- **THEN** the values are 135, 127, 120, 113, 104, 100, 100, 100 for -20 to 120 °C

### Requirement: Curve editing
A curve SHALL show the map toolbar, the tools line, a vertical table and its graph. Selection,
keyboard, inline and bulk edit, clipboard and interpolation SHALL follow `heatmap-editing` on both the
breakpoint and the value columns. An axis value changed in bulk SHALL be a whole number. Selecting a
point on the graph SHALL move the keyboard to the table. Dragging a point of the graph SHALL change its value only. As on the 2D chart of the maps, dragging
the mouse from an empty area SHALL select the points inside the rectangle, and pointing at the graph
SHALL show a tooltip with the breakpoint and the value of the nearest point.
Each curve SHALL have its own undo history, which Ctrl+Z on that item uses.

#### Scenario: Interpolating
- **WHEN** the user selects 5 values and taps "Interpolar"
- **THEN** the three inner values are interpolated, the breakpoints stay and one undo restores them

#### Scenario: Shortcuts on the breakpoints
- **WHEN** the user selects breakpoints and presses V, Ctrl+C or Ctrl+V
- **THEN** the shortcut acts on them as on any other cell

#### Scenario: Dragging
- **WHEN** the user drags the point at 20 °C
- **THEN** its value changes and its temperature does not

### Requirement: Reference of a curve
A curve SHALL show the chosen reference as a dashed line on the graph and the reference value beside a
differing cell, with no collapsible reference section. With no edit, the curve SHALL start from what `map-reference` defines, editable.

#### Scenario: Only read from the ECU
- **WHEN** the curve was read and nothing copied
- **THEN** the reference values are shown editable and changing one creates the edit
