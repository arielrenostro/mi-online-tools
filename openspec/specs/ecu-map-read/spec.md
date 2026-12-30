# ecu-map-read Specification

## Purpose

Reading the map from the ECU, per screen or all at once, and applying it to the loaded map.

## Requirements

### Requirement: Reading is requested by the user
The app SHALL read map data from the ECU only when the user asks for it. Connecting SHALL NOT read
any axis or table.

#### Scenario: Connecting
- **WHEN** the Master starts streaming
- **THEN** no map command is sent

#### Scenario: Reading one table
- **WHEN** the user taps "Ler da ECU" on the Eficiência Volumétrica, Ignition or Lambda tab
- **THEN** the app reads the RPM and MAP axes and the 16 lines of that table only

#### Scenario: Reading everything
- **WHEN** the user taps "Ler tudo"
- **THEN** the app reads the two axes and the three tables in a single pause of the streaming

### Requirement: Reading needs a connected ECU
The read actions SHALL be enabled only while the Master is streaming. The Mapa screens SHALL show the
connection state, with "Conectar" when there is no connection and a link to the ECU screen while the
connection is not ready. Opening a Mapa screen SHALL NOT open the connection by itself.

#### Scenario: No connection
- **WHEN** the user opens a Mapa screen without a connection
- **THEN** the read actions are disabled and the screen shows the ECU as disconnected with "Conectar"

#### Scenario: Connecting from the Mapa screen
- **WHEN** the user taps "Conectar" and the Master starts streaming
- **THEN** the screen shows the ECU connected and the read actions are enabled

#### Scenario: No data
- **WHEN** the frames stop arriving or the connection is lost
- **THEN** the read actions are disabled

### Requirement: Only complete data is applied
A table SHALL be applied only when all of its lines were answered with 16 integers, and nothing
SHALL be applied without both axes.

#### Scenario: A line without answer
- **WHEN** one VE line is not answered in 3 seconds during "Ler tudo"
- **THEN** VE is reported as not read and keeps its previous content, and the other tables can be
  applied

#### Scenario: Axis without answer
- **WHEN** an axis line is not answered
- **THEN** nothing is applied and the user is told

#### Scenario: Connection lost
- **WHEN** the connection drops during a reading
- **THEN** nothing is applied and the user is told

### Requirement: Applying a reading
A reading SHALL be applied directly when the ECU axes equal the loaded map's and no read table has
edits, and also when no map is loaded. Otherwise the app SHALL open the same selection used to import
a file, with its axes and tables rules, and SHALL change nothing until the user confirms. Each applied
table SHALL record the ECU and the time of the reading as its origin.

#### Scenario: Same axes, no edits
- **WHEN** the ECU axes equal the loaded ones and VE has no edits
- **THEN** VE is replaced without a dialog and shows the ECU origin

#### Scenario: Read table with edits
- **WHEN** VE has edits and VE is read
- **THEN** the selection says those edits will be lost before anything changes

#### Scenario: Different axes
- **WHEN** the ECU axes differ from the loaded ones
- **THEN** the selection opens with the axes and the tables read, with the warning about the axes

### Requirement: Progress and one reading at a time
While reading, the app SHALL show the progress and SHALL NOT start another reading.

#### Scenario: Reading in progress
- **WHEN** a reading is running
- **THEN** the read actions are disabled and show how many lines were read

### Requirement: Simulated map
The simulator SHALL answer the axis and table lines with a sample map.

#### Scenario: Reading in the simulator
- **WHEN** the simulator is active and the user reads VE
- **THEN** 18 lines are answered in a single pause and VE shows the ECU origin
