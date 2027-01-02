# mapa-motor Specification

## Purpose

The "Ajustes do motor" tab of Mapa, where the loose settings of the engine are edited on one screen,
in titled sections.

## Requirements

### Requirement: Single screen
The "Ajustes do motor" tab SHALL show on one screen, at `/mapa/motor`, the settings of Injeção,
Partida, Ac. Rápida, Rotação, Sensores and Câmbio, as titled sections in that order, with no section
menu or selector. The blocks of a section SHALL be in one column on a narrow screen and MAY be side by
side on a wide one.

#### Scenario: Everything at once
- **WHEN** the user opens the tab with the sample map in edit
- **THEN** pulses, ramps, limits, idle curve, sensors and gear speeds are all reachable by scrolling

#### Scenario: Section titles
- **WHEN** the user scrolls the screen
- **THEN** each group of blocks is under its section title

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** the blocks are in one column and there is no section selector

### Requirement: Screen actions
The screen SHALL have one map toolbar, following `mapa-layout`, acting on all its settings. Writing
SHALL send only the settings that have an edit. "Copiar referência" SHALL copy every setting the
chosen reference has. An invalid field SHALL block the whole write.

#### Scenario: Writing edits of two blocks
- **WHEN** Partida and Sensores have edits and the user writes
- **THEN** both are written after one confirmation that names them

#### Scenario: Invalid field elsewhere
- **WHEN** the TPS ramp has an invalid end and the user writes an edit of Partida
- **THEN** nothing is sent and a toast names Ac. Rápida

### Requirement: Screen undo
Undo and redo, by button or keyboard, SHALL follow the order of the user's changes across all blocks,
and one action SHALL be one step.

#### Scenario: Two blocks
- **WHEN** the user changes Pulso base, then Shift Light, then undoes once
- **THEN** only Shift Light returns to its previous value

#### Scenario: Copy is one step
- **WHEN** "Copiar referência" replaces edits in several blocks and the user undoes once
- **THEN** all of them return

### Requirement: One reference for the screen
The toolbar choice SHALL apply to every block. A block that the chosen source lacks SHALL compare with
the other source and SHALL say so in place. The toolbar SHALL show the most recent origin among the
settings of the chosen source.

#### Scenario: Partial reference
- **WHEN** "ECU" is chosen, only Partida was read and the file has all the settings
- **THEN** Partida compares with the ECU and the other blocks say they compare with the file

### Requirement: Screen without a map
The screen SHALL open and be editable with none or only some of its settings loaded, with no notice.
What each block shows before the first change SHALL follow `map-reference`.

#### Scenario: Nothing loaded
- **WHEN** no map is imported or read
- **THEN** all six sections show blank values and can be edited

### Requirement: Injeção and Partida sections
Injeção SHALL show "Pulso base" (us), "Ângulo de injeção" (° APMS) and "Timer da bomba" (x 0,1 s)
in a block "Injeção", and "Cut off in" and "Cut off out" (RPM) in a block "Cut off". Partida SHALL show
"Pulso de partida" (us) and "Dwell adicional" (us).

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** Injeção shows 9400, 6, 0, 2000 and 1750, and Partida shows 6700 and 8000

### Requirement: Sensores and Câmbio sections
Sensores SHALL show "Offset de ignição" (°) and "Borda do sinal" in a block "Sensor de rotação", and
"Valor cilindro 1" in a block "Sensor de fase". Borda do sinal SHALL be a choice between "Negativo"
and "Positivo", and Valor cilindro 1 among those and "Semi Sequencial". Câmbio SHALL show "Divisor de
velocidade" and, in a block "Vel @ 3000 RPM", the fields "1ª marcha" to "6ª marcha" (km/h), in that
order.

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** Sensores shows 117, Negativo and Negativo, and Câmbio shows 1960 and, from 1ª to 6ª, 20,
  39, 57, 75, 95 and 0

### Requirement: Step buttons
Every numeric field of "Ajustes do motor" outside a table cell SHALL have − and + buttons. The step
SHALL be 10 us for the two pulses, 20 us for dTPS Adic. Max., 100 us for Dwell adicional, 50 RPM for
RPM values other than Hister. Max. RPM, and 1 for the others. "−" SHALL NOT take a value below zero.

#### Scenario: One step up
- **WHEN** Pulso base is 9400 us and the user taps "+"
- **THEN** it becomes 9410 us and one undo restores 9400

#### Scenario: At zero
- **WHEN** Timer da bomba is 0 and the user taps "−"
- **THEN** it stays 0

#### Scenario: Idle table
- **WHEN** the user looks at the idle table
- **THEN** its cells have no buttons
