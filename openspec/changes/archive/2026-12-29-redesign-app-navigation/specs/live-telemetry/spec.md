# Spec Delta

## ADDED Requirements

### Requirement: Connection details on the ECU screen
The ECU screen SHALL show the connection state and, when streaming, the ECU model. While the Master is
connected it SHALL also show the device name, the amount of data received and the receive rate per
second, measured every second, and SHALL mark the simulator when active.

#### Scenario: Receive rate
- **WHEN** data is arriving from the Master
- **THEN** the screen shows the total followed by the rate of the last second, such as
  `12.3 KB · 1.2 KB/s`

#### Scenario: Rate without data
- **WHEN** the Master stays connected and nothing arrives for a second
- **THEN** the rate shows `0 B/s` and the total stays

#### Scenario: Data stops
- **WHEN** no valid frame arrives for 3 seconds
- **THEN** the screen reports that there is no data

## MODIFIED Requirements

### Requirement: Live signal list
While there is a connection to the Master, or values already received, Painéis SHALL list
every signal by name and value, in the shared signal order and with the shared formatting.

#### Scenario: Connected and streaming
- **WHEN** frames arrive
- **THEN** the list updates, in one column on a portrait phone and two columns on wide screens

#### Scenario: Signal never received
- **WHEN** a signal has not arrived
- **THEN** its row shows "—"

### Requirement: Values are kept when data stops
The app SHALL keep the last values on screen when the data or the connection is lost. It SHALL
clear them only when the user disconnects or forgets the Master, or switches the simulator on or
off.

#### Scenario: Link drops
- **WHEN** the connection is lost after values were received
- **THEN** the values stay and the ECU indicator and Painéis report the loss

#### Scenario: Voluntary disconnect
- **WHEN** the user taps "Desconectar"
- **THEN** the values are cleared

## REMOVED Requirements

### Requirement: Live status bar
**Reason**: The global bar takes height on phones.
**Migration**: The state is on the ECU indicator (app-shell) and the details on the ECU screen.
