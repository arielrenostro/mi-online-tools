# mapa-aceleracao Specification

## Purpose

The Ac. Rápida section of "Ajustes do motor", where the rapid acceleration enrichment and the kick are edited.

## Requirements

### Requirement: Ac. Rápida section
"Ajustes do motor" SHALL have an "Ac. Rápida" section at `/mapa/motor/aceleracao`, showing the
acceleration fields with their software names and units in the blocks "Rápida × RPM",
"Rápida × Ângulo TPS", "Enriquecimento" (dTPS Gatilho, dTPS Const., dTPS Adic. Max.) and "Kick"
(Nº Pulsos Kick, Nº Pulsos por Ciclo, dTPS Kick). It SHALL NOT show "rpm kick <".

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the blocks are in one column below the section selector

### Requirement: Ramp graphs
Each ramp SHALL have a graph with the factor in % (100 % up to the start, falling linearly to 0 % at
the end), the reference as a dashed line, and two handles that change the start and the end.

#### Scenario: Dragging the end
- **WHEN** the user drags the end of the RPM ramp
- **THEN** the field follows and one undo restores the previous value

### Requirement: Reference beside each field
A field whose value differs from the chosen reference SHALL show "ref" and the reference value, and
tapping it SHALL copy that value only.

#### Scenario: Copying one value
- **WHEN** dTPS Const. is 150, the reference has 140 and the user taps "ref 140"
- **THEN** dTPS Const. becomes 140 and the other fields stay

### Requirement: Tab actions
The section SHALL offer the "ECU"/"Arquivo" choice, "Ler da ECU", "Copiar referência", "Gravar na
ECU", undo and redo, with the enabling and confirmation rules of the table tabs. With no edit, the
fields SHALL show what the edit would start from (see `map-reference`), editable.

#### Scenario: Only read from the ECU
- **WHEN** acceleration was read and nothing copied
- **THEN** the values of the reference are shown editable and changing one creates the edit

#### Scenario: Disconnected
- **WHEN** the Master is not streaming
- **THEN** editing works and reading and writing are disabled

### Requirement: Ramp fields before the graph
The two fields of each ramp SHALL come before its graph: at its left when the block has room, above it
otherwise.

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** "100% até" and "0% a partir de" are above the graph
