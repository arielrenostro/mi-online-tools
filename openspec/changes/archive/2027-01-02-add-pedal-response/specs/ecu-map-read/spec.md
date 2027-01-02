# Spec Delta

## ADDED Requirements

### Requirement: Reading the pedal response
"Ler da ECU" on "Acelerador" SHALL read `#T03` only, with no axes, and SHALL change only the pedal
response of the ECU reference. The simulator SHALL answer, keep and echo `#T03`.

#### Scenario: Reading in the simulator
- **WHEN** the simulator is active and the user reads on "Acelerador"
- **THEN** only `#T03` is requested and the edit does not change

## MODIFIED Requirements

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
- **THEN** the app reads the two axes, the three tables, the settings lines, the seven curve lines and the pedal response line
  in a single pause of the streaming

