# Spec Delta

## MODIFIED Requirements

### Requirement: Reading is requested by the user
The app SHALL read map data from the ECU only when the user asks for it. Connecting SHALL NOT read
any axis, table or settings group. The engine phase read of `live-phase` is not a map reading.

#### Scenario: Connecting
- **WHEN** the Master starts streaming
- **THEN** no axis, table or settings reading is applied to the map

#### Scenario: Reading one table
- **WHEN** the user taps "Ler da ECU" on the Eficiência Volumétrica, Ignição or Lambda tab
- **THEN** the app reads the RPM and MAP axes and the 16 lines of that table only

#### Scenario: Reading everything
- **WHEN** the user taps "Ler tudo"
- **THEN** the app reads the two axes, the three tables and the `#X01`, `#X02` and `#X05` lines in a
  single pause of the streaming

## ADDED Requirements

### Requirement: Reading settings
"Ler da ECU" on Ac. Rápida SHALL read `#X05` and `#X02`, and on Rotação `#X02` and `#X01`, with no
axes. A group SHALL enter the ECU reference only when all its lines are answered with 16 integers.

#### Scenario: Reading acceleration
- **WHEN** the user reads on Ac. Rápida
- **THEN** 2 lines are requested and the edit does not change

#### Scenario: One line missing
- **WHEN** "Ler tudo" gets no answer for `#X01`
- **THEN** RPM control is reported as not read and the rest is applied
