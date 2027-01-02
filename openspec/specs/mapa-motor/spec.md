# mapa-motor Specification

## Purpose

The "Ajustes do motor" tab of Mapa, where the loose settings of the engine are edited, organized in
sections.

## Requirements

### Requirement: Ajustes do motor tab
Mapa SHALL have an "Ajustes do motor" tab, after Lambda, with the sections Injeção, Partida,
Ac. Rápida, Rotação, Sensores and Câmbio, in that order, each at its own address under `/mapa/motor`.
Opening the tab SHALL show the section last used, or Injeção.

#### Scenario: Coming back
- **WHEN** the user leaves the Sensores section for VE and opens "Ajustes do motor" again
- **THEN** Sensores is shown

#### Scenario: First visit
- **WHEN** the user opens the tab for the first time
- **THEN** Injeção is shown

### Requirement: Section navigation
On a wide screen the sections SHALL be in a list beside the content. On a narrow screen they SHALL be
in a selector above the content. Every section SHALL be listed whether or not its settings are loaded.

#### Scenario: Phone
- **WHEN** the screen is narrow
- **THEN** a selector shows the current section and choosing another opens it

#### Scenario: Nothing loaded
- **WHEN** no map is imported or read
- **THEN** all six sections can be opened and each shows its notice

### Requirement: Section actions
Each section SHALL follow `mapa-layout`, with its own map toolbar acting only on the settings of that
section, and SHALL show the reference beside differing values.

#### Scenario: Writing one section
- **WHEN** the user writes on Partida while Sensores also has edits
- **THEN** only the Partida positions are written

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
The buttons SHALL be disabled when the section has no edit.

#### Scenario: One step up
- **WHEN** Pulso base is 9400 us and the user taps "+"
- **THEN** it becomes 9410 us and one undo restores 9400

#### Scenario: At zero
- **WHEN** Timer da bomba is 0 and the user taps "−"
- **THEN** it stays 0

#### Scenario: Idle table
- **WHEN** the user opens Rotação
- **THEN** the cells of the idle table have no buttons
