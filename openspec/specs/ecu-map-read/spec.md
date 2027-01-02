# ecu-map-read Specification

## Purpose

Reading the map from the ECU, per screen or all at once, and applying it to the loaded map.

## Requirements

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

### Requirement: Reading needs a connected ECU
The read actions SHALL be enabled only while the Master is streaming. Not being connected is a normal
state: the Mapa screens SHALL NOT show the connection state, a notice about it or a way to connect.

#### Scenario: No connection
- **WHEN** the user opens a Mapa screen without a connection
- **THEN** the read actions are disabled and nothing else about the connection is shown

#### Scenario: Connected on the ECU screen
- **WHEN** the Master is streaming and the user opens a Mapa screen
- **THEN** the read actions are enabled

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

### Requirement: A reading updates the ECU reference
A complete reading SHALL be stored directly in the ECU reference, without any dialog, recording the
time per table. It SHALL NOT change the file reference or the edit. When the ECU axes differ from the
stored ones, ECU tables not read in it SHALL be discarded.

#### Scenario: Reading over edits
- **WHEN** VE has edits and VE is read
- **THEN** the ECU reference gets the new VE and the edits stay

#### Scenario: Axes changed
- **WHEN** the ECU reference has Ignição, the ECU axes changed and VE is read
- **THEN** the ECU reference has VE on the new axes and no Ignição

### Requirement: Reading settings
"Ler da ECU" on "Ajustes do motor" SHALL read `#X01`, `#X02`, `#X05` and `#G02`, with no axes. A
group SHALL enter the ECU reference only when all its lines are answered with 16 integers, and only
the groups asked for SHALL change.

#### Scenario: Reading acceleration
- **WHEN** the user reads on "Ajustes do motor"
- **THEN** those 4 lines are requested once each and the edit does not change

#### Scenario: Reading one section
- **WHEN** the user reads on "Ajustes do motor"
- **THEN** all its blocks are read at once, and the curves and tables of the ECU reference do not change

#### Scenario: Reading Câmbio in the simulator
- **WHEN** the simulator is active and the user reads on "Ajustes do motor"
- **THEN** `#X02` and `#G02` are answered and the sample speeds are in the ECU reference

#### Scenario: One line missing
- **WHEN** "Ler tudo" gets no answer for `#X01`
- **THEN** RPM control is reported as not read and the rest is applied

### Requirement: Reading a curve
"Ler da ECU" on a curve SHALL read its line only, with no axes, and SHALL change only that curve of the
ECU reference. The simulator SHALL answer the seven curve lines.

#### Scenario: Reading one curve
- **WHEN** the user reads on "Tempo morto"
- **THEN** only `#F40` is requested and the edit does not change

### Requirement: RPM axis for the boost items
Reading "Por marcha", "Por rotação" or "Overboost" SHALL also read `#I20`, only to show the RPM of the
columns: it SHALL NOT change any table or the edit, and without an answer the item SHALL still be
applied.

#### Scenario: Only boost read
- **WHEN** nothing else is loaded and the user reads on "Por rotação"
- **THEN** `#X09` and `#I20` are requested and the rows show the RPM values

### Requirement: Reading boost
"Ler da ECU" on a Boost item SHALL read `#G03` to `#G08` on "Por marcha", `#X09` on
"Por rotação", `#G02` and `#X08` on "Overboost" and `#X10` on "Controle". Only that group of the ECU reference SHALL change.
The simulator SHALL answer these lines with the sample values.

#### Scenario: Reading the control
- **WHEN** the user reads on "Controle"
- **THEN** only `#X10` is requested and the edit does not change

#### Scenario: One target line missing
- **WHEN** `#G05` gets no answer
- **THEN** "Por marcha" is reported as not read and keeps its previous content

### Requirement: Reading the pedal response
"Ler da ECU" on "Acelerador" SHALL read `#T03` only, with no axes, and SHALL change only the pedal
response of the ECU reference. The simulator SHALL answer, keep and echo `#T03`.

#### Scenario: Reading in the simulator
- **WHEN** the simulator is active and the user reads on "Acelerador"
- **THEN** only `#T03` is requested and the edit does not change
