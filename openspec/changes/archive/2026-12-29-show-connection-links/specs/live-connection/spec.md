# Spec Delta

## ADDED Requirements

### Requirement: Two links shown separately
The state card of the ECU screen SHALL always show two rows, "Ponte" (app to bridge) and "Master"
(bridge to ECU), in this order, each with a text and a mark distinguishable by shape, not by color
alone. The marks SHALL be an empty ring (not reached), a spinner (in progress), a check (connected)
or an alert (needing attention).

#### Scenario: Bridge not reached
- **WHEN** the app is off
- **THEN** "Ponte" reads "Desconectada" and "Master" reads "Aguardando a ponte", both with an empty ring

#### Scenario: Reaching the bridge
- **WHEN** the app is trying to open the connection to the bridge
- **THEN** "Ponte" reads "Conectando…" with a spinner and "Master" reads "Aguardando a ponte"

#### Scenario: Bridge unusable
- **WHEN** another device has taken over the bridge, or its protocol version is incompatible
- **THEN** "Ponte" reads "Outro aparelho assumiu" or "Versão incompatível" with an alert, and "Master"
  reads "Aguardando a ponte"

#### Scenario: Bridge without a Master
- **WHEN** the bridge reports `idle`
- **THEN** "Ponte" reads "Conectada" with a check and "Master" reads "Nenhuma conectada" with an empty
  ring

#### Scenario: Working on the Master
- **WHEN** the bridge reports `scanning`, `connecting`, `pairing` or `reconnecting`
- **THEN** "Ponte" reads "Conectada" and "Master" says which of these is happening, naming the device
  when one is involved, with an alert for `reconnecting` and a spinner otherwise

#### Scenario: Master connected
- **WHEN** the bridge reports `connected`
- **THEN** "Ponte" reads "Conectada" and "Master" shows the state of the conversation with the ECU
  (identifying, connected with its model, no data or disconnecting)

## MODIFIED Requirements

### Requirement: ECU screen content
The ECU screen SHALL show a state card first and then only what belongs to the current step: device
search, pairing, engine phase and connection help. An action that does not apply to the current state
SHALL be hidden rather than disabled. Disconnect and forget SHALL be inside the state card, and the
simulator card SHALL be at the end of the screen.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the state card holds the connection details, "Desconectar" and "Esquecer", then comes
  "Fase", and last the simulator card when the simulator is active

#### Scenario: Disconnected from the bridge
- **WHEN** the app is off or trying to reach the bridge and the simulator is not active
- **THEN** the screen shows the state card, then the connection help, then the simulator card

#### Scenario: One statement of the state
- **WHEN** any state is shown
- **THEN** each link is described once, in its row of the state card, with an error message inside
  the same card
