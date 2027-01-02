# Spec Delta

## MODIFIED Requirements

### Requirement: Connection indicator on the ECU destination
The ECU destination SHALL show the state of the connection on every screen: off, bridge only, in
progress, connected or needing attention. Each state SHALL be distinguishable by shape or icon, not
by color alone, and SHALL be exposed as text to assistive technology. Screens that name the state in
one text SHALL say how far the connection got.

#### Scenario: Data stops while on another screen
- **WHEN** the user is in Mapas or Datalog and no valid frame arrives for 3 seconds
- **THEN** the ECU destination shows that the connection needs attention

#### Scenario: Never connected
- **WHEN** the connection was not started or was cancelled
- **THEN** the ECU destination shows no connection mark, and the screens that name the state say
  "Sem ponte", or "Sem Master" in Serial mode

#### Scenario: Bridge without a Master
- **WHEN** the bridge has answered and no Master is connected or being connected
- **THEN** the ECU destination and the Início status show a ring with a center dot, and the screens
  that name the state say "Ponte ok · sem Master"

#### Scenario: Notice on Painéis
- **WHEN** Painéis is open and the Master is not connected
- **THEN** the notice shows the state text alone, with the link "Conectar na ECU"
