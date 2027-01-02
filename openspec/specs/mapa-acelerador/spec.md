# mapa-acelerador Specification

## Purpose

The "Acelerador" tab of Mapa, where the response of the electronic throttle to the pedal is edited.

## Requirements

### Requirement: Accelerator tab
Mapa SHALL have the tab "Acelerador", at `/mapa/acelerador`, with one map toolbar following
`mapa-layout` and the sections "Resposta do pedal - Modo 1" and "Resposta do pedal - Modo 2", with no
item menu. It SHALL open with or without a map loaded.

#### Scenario: Sample map
- **WHEN** the sample map is being edited and the user opens the tab
- **THEN** Modo 1 shows 0, 4, 7, 10, 25, 50, 73, 100 and Modo 2 shows 0, 7, 20, 40, 69, 80, 90, 100

#### Scenario: Reopening Mapa
- **WHEN** the user leaves "Acelerador" and comes back to Mapa
- **THEN** "Acelerador" is shown

### Requirement: Pedal curves
Each curve SHALL be a vertical table and a graph of the throttle opening in % over the pedal position,
fixed at 0, 14, 28, 42, 57, 71, 85 and 100 %. Only the throttle values SHALL change, with the editing,
reference and narrow layout rules of the compensation curves.

#### Scenario: Fixed axis
- **WHEN** the user types a value in a pedal cell
- **THEN** the pedal position stays and no edit is created

#### Scenario: Dragging a point
- **WHEN** the user drags the fourth point of Modo 1 to 20
- **THEN** its throttle value is 20 and Modo 2 does not change

### Requirement: One history for both curves
Both curves SHALL share the tab's undo, redo, reference choice, reading and writing.

#### Scenario: Undo across curves
- **WHEN** the user changes Modo 1, then Modo 2, then undoes once
- **THEN** only Modo 2 returns to its previous value
