## MODIFIED Requirements

### Requirement: ECU screen content
The ECU screen SHALL show a state card first, the recording card right below it, and then only what
belongs to the current step: device search, pairing, engine phase and connection help. An action that
does not apply to the current state SHALL be hidden rather than disabled. Disconnect and forget SHALL
be inside the state card, and the simulator card SHALL be at the end of the screen.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the state card holds the connection details, "Desconectar" and "Esquecer", then come
  "Gravação" and "Fase", and last the simulator card when the simulator is active

#### Scenario: Disconnected from the bridge
- **WHEN** the app is off or trying to reach the bridge and the simulator is not active
- **THEN** the screen shows the state card, the recording card, the connection help and the simulator
  card

#### Scenario: Recording needs a connection
- **WHEN** there is no recording and the Master is not streaming
- **THEN** the recording card says a connection is needed or, with automatic recording on, that
  recording will start by itself

#### Scenario: One statement of the state
- **WHEN** any state is shown
- **THEN** its title appears once, in the state card, with an error message inside the same card
