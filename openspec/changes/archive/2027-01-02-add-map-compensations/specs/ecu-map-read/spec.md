# Spec Delta

## MODIFIED Requirements

### Requirement: Reading settings
"Ler da ECU" on a section of "Ajustes do motor" SHALL read, with no axes: `#X02` on Injeção,
Partida and Outros; `#X02` and `#X05` on Sensores and Ac. Rápida; `#X02` and `#X01` on Rotação. A group
SHALL enter the ECU reference only when all its lines are answered with 16 integers, and only the
groups asked for SHALL change.

#### Scenario: Reading acceleration
- **WHEN** the user reads on Ac. Rápida
- **THEN** 2 lines are requested and the edit does not change

#### Scenario: Reading one section
- **WHEN** the user reads on Injeção
- **THEN** only `#X02` is requested and the other groups of the ECU reference do not change

#### Scenario: One line missing
- **WHEN** "Ler tudo" gets no answer for `#X01`
- **THEN** RPM control is reported as not read and the rest is applied

### Requirement: Reading is requested by the user
The app SHALL read map data from the ECU only when the user asks for it. Connecting SHALL NOT read
any axis, table or settings group. The engine phase read of `live-phase` is not a map reading.

#### Scenario: Connecting
- **WHEN** the Master starts streaming
- **THEN** no axis, table or settings reading is applied to the map

#### Scenario: Reading one table
- **WHEN** the user taps "Ler da ECU" on "Mapa VE", "Mapa de ignição" or Lambda
- **THEN** the app reads the RPM and MAP axes and the 16 lines of that table only

#### Scenario: Reading everything
- **WHEN** the user taps "Ler tudo"
- **THEN** the app reads the two axes, the three tables, the settings lines and the seven curve lines
  in a single pause of the streaming

## ADDED Requirements

### Requirement: Reading a curve
"Ler da ECU" on a curve SHALL read its line only, with no axes, and SHALL change only that curve of the
ECU reference. The simulator SHALL answer the seven curve lines.

#### Scenario: Reading one curve
- **WHEN** the user reads on "Tempo morto"
- **THEN** only `#F40` is requested and the edit does not change
