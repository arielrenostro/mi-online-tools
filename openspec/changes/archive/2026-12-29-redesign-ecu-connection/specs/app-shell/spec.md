# Spec Delta

## MODIFIED Requirements

### Requirement: Connection indicator on the ECU destination
The ECU destination SHALL show the state of the connection on every screen: off, in progress,
connected or needing attention. Each state SHALL be distinguishable by shape or icon, not by color
alone, and SHALL be exposed as text to assistive technology.

#### Scenario: Data stops while on another screen
- **WHEN** the user is in Mapas or Datalog and no valid frame arrives for 3 seconds
- **THEN** the ECU destination shows that the connection needs attention

#### Scenario: Never connected
- **WHEN** the connection was not started or was cancelled
- **THEN** the ECU destination shows no connection mark

#### Scenario: Bridge without a Master
- **WHEN** the bridge has answered and no Master is connected or being connected
- **THEN** the ECU destination shows no connection mark, and the screens that name the state say
  "Nenhuma Master conectada"
