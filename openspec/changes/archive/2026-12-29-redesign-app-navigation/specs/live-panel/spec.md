# Spec Delta

## ADDED Requirements

### Requirement: Painéis without a connection
While there is no connection to the Master and no value was received, Painéis SHALL show an empty
state with the connection state and a button that opens the ECU screen.

#### Scenario: Opening disconnected
- **WHEN** the user opens Painéis with no connection
- **THEN** no panel is shown and "Conectar na ECU" opens the ECU screen

### Requirement: Full screen panel
Painéis SHALL offer immersive mode (see `app-shell`) showing only the panel, which fills the screen.
While data is not arriving, a notice in text SHALL stay visible over it.

#### Scenario: Entering full screen
- **WHEN** the user activates full screen on Painéis
- **THEN** the eleven signals fill the screen and the signal list is not shown

#### Scenario: Connection lost in full screen
- **WHEN** the connection is lost in full screen
- **THEN** the values are dimmed and a notice says the ECU is disconnected

## MODIFIED Requirements

### Requirement: Fixed panel at the top of the live section
While there is a connection to the Master, or values already received, Painéis SHALL show a panel
above everything else on the screen, including the signal list. The user SHALL NOT be able to
configure it.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the panel comes first, followed by the full signal list, reachable by scrolling

#### Scenario: Never connected
- **WHEN** there is no connection to the Master and no value was received
- **THEN** no panel is shown

### Requirement: Panel layout fits the screen
The whole panel SHALL fit the visible area of Painéis without scrolling, in two columns by
six rows in portrait and four columns by three rows in landscape, with RPM spanning two columns.

#### Scenario: Portrait phone
- **WHEN** the phone is upright and no notice is shown above the panel
- **THEN** the eleven signals are visible without scrolling

#### Scenario: Rotating the phone
- **WHEN** the phone is turned to landscape
- **THEN** the panel changes to the landscape arrangement and remains entirely visible
