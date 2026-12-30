# live-panel Specification

## Purpose

Shows the most important live signals in large, fixed positions, so they can be read at a glance
inside the vehicle, together with the extremes each one reached.

## Requirements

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

### Requirement: Panel signals
The panel SHALL show RPM, MAP, Boost, Lambda 1, Lambda Target, Lambda Corr, Ign. Adv., CLT, IAT,
Batt Volt. and Pressão Óleo, each with its name, unit and current value, with the same precision
as the signal list.

#### Scenario: Value received
- **WHEN** a frame carries one of these signals
- **THEN** its cell shows the new value in large type

#### Scenario: Signal never received
- **WHEN** a panel signal has not arrived
- **THEN** its cell shows "—" and no minimum or maximum

### Requirement: Panel layout fits the screen
The whole panel SHALL fit the visible area of Painéis without scrolling, in two columns by
six rows in portrait and four columns by three rows in landscape, with RPM spanning two columns.

#### Scenario: Portrait phone
- **WHEN** the phone is upright and no notice is shown above the panel
- **THEN** the eleven signals are visible without scrolling

#### Scenario: Rotating the phone
- **WHEN** the phone is turned to landscape
- **THEN** the panel changes to the landscape arrangement and remains entirely visible

### Requirement: Session extremes
Each cell SHALL show, in small type, the lowest and highest value its signal had since reading
started. The extremes SHALL be cleared together with the live values and only then.

#### Scenario: New extreme
- **WHEN** a frame brings a value above the current maximum or below the current minimum
- **THEN** the cell shows that value as the new maximum or minimum

#### Scenario: Link drops and returns
- **WHEN** the connection is lost and later restored
- **THEN** the minimum and maximum from before the drop are kept

#### Scenario: Voluntary disconnect
- **WHEN** the user disconnects or forgets the Master, or switches the simulator on or off
- **THEN** the minimum and maximum are cleared

#### Scenario: Another section
- **WHEN** values arrive while the user is in Mapa or Datalog
- **THEN** they are counted in the minimum and maximum

### Requirement: Stale values are dimmed
While values are on screen but no new data is arriving, the panel SHALL dim its values.

#### Scenario: Data stops
- **WHEN** no valid frame arrives for 3 seconds, or the connection to the Master is lost
- **THEN** the last values, minimums and maximums stay visible and dimmed

#### Scenario: Data resumes
- **WHEN** valid frames arrive again
- **THEN** the values return to their normal appearance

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
