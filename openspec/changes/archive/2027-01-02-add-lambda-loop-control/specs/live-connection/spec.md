# Spec Delta

## MODIFIED Requirements

### Requirement: ECU screen content
The ECU screen SHALL show a state card first and then only what belongs to the current step: device
search, pairing, ECU adjustments and connection help. An action that does not apply to the current state
SHALL be hidden rather than disabled. Disconnect and forget SHALL be inside the state card, and the
simulator card SHALL be at the end of the screen.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the state card holds the connection details, "Desconectar" and "Esquecer", then comes
  "Ajustes na ECU", with "Fase" and "Malha lambda", and last the simulator card when the simulator is active

#### Scenario: Disconnected from the bridge
- **WHEN** the app is off or trying to reach the bridge and the simulator is not active
- **THEN** the screen shows the state card, then the connection help, then the simulator card

#### Scenario: One statement of the state
- **WHEN** any state is shown
- **THEN** each link is described once, in its row of the state card, with an error message inside
  the same card
