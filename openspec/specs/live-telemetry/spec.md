# live-telemetry Specification

## Purpose

Turns the bytes of the Master ECU, received through the bridge or by Bluetooth, into live signal values and shows
them, together with the state of the live connection.

## Requirements

### Requirement: ECU handshake starts streaming
When the Master becomes connected, through the bridge or by Bluetooth, the app SHALL send `#D50` and, as soon as a reply containing
`#D50` arrives, send `#D01`. Without a reply in 5 seconds it SHALL try again after 2 seconds.

#### Scenario: Master identifies itself
- **WHEN** the reply to `#D50` is `#D50;ME7.4.4`
- **THEN** the app sends `#D01` immediately and keeps `ME7.4.4` as the ECU model

#### Scenario: No reply
- **WHEN** no reply to `#D50` arrives within 5 seconds
- **THEN** the app sends `#D50` again 2 seconds later, without disconnecting

#### Scenario: Connection restored
- **WHEN** the Master becomes connected again after a drop
- **THEN** the handshake is repeated

### Requirement: Streaming resumes after silence
While `connected`, if no valid frame arrives for 3 seconds, outside a command exchange, the app SHALL repeat the handshake.

#### Scenario: ECU stops sending
- **WHEN** the ignition is switched off and frames stop
- **THEN** the app keeps trying the handshake and resumes when the ECU answers

### Requirement: Each frame updates the values on its own
The app SHALL apply a `#D01` or `#D02` frame as soon as it arrives, without waiting for the other.
Signals not carried by that frame SHALL keep their last value.

#### Scenario: Only one kind of frame arrives
- **WHEN** only `#D01` frames are received
- **THEN** the signals of `#D01` update and those of `#D02` show "—"

#### Scenario: Frame split across messages
- **WHEN** a line arrives in pieces or several lines arrive together
- **THEN** each complete line is processed exactly once

### Requirement: Invalid frames are discarded whole
The app SHALL discard a frame that does not have 17 fields, or in which any field of a known signal
is not a number. A discarded frame SHALL change no value.

#### Scenario: One corrupted field
- **WHEN** a `#D01` frame has a valid RPM and a non-numeric MAP
- **THEN** neither RPM nor MAP changes, and the next `#D02` frame is applied normally

#### Scenario: Other lines
- **WHEN** a line is neither `#D01` nor `#D02`, such as `#D03`
- **THEN** it changes no value

### Requirement: Live values match the datalog
Live signals SHALL use the same names, unit conversions, derived formulas and configurable
constants as the Datalog module. A derived signal SHALL use the latest value of each input and
SHALL be shown as "—" until all of them have arrived.

#### Scenario: Same raw data
- **WHEN** the same raw fields are received live and imported from a CSV
- **THEN** every signal, including Potência and Torque, has the same value in both

#### Scenario: Input from the other frame
- **WHEN** no `#D02` frame, which carries IAT, has arrived yet
- **THEN** Potência and Torque show "—"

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

### Requirement: Stop command on disconnect
When the user disconnects or forgets the Master while connected, the app SHALL send `#D00` before
sending `disconnect` or `forget` to the bridge, or before closing the Bluetooth port.

#### Scenario: Disconnecting
- **WHEN** the user taps "Desconectar" while streaming
- **THEN** the Master receives `#D00`, then the bridge receives `disconnect`, and no further `#D01`
  is sent

#### Scenario: Disconnecting in Serial mode
- **WHEN** the user taps "Desconectar" while streaming by Bluetooth
- **THEN** the Master receives `#D00` before the port is closed

### Requirement: Disconnect and forget ask for confirmation
The app SHALL ask for confirmation before disconnecting or forgetting the Master, wherever those
actions are offered, and SHALL do nothing until the user confirms.

#### Scenario: Confirmed
- **WHEN** the user taps "Desconectar" or "Esquecer" and confirms
- **THEN** the action is carried out

#### Scenario: Dismissed
- **WHEN** the user closes the confirmation
- **THEN** nothing is sent and the values keep updating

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

### Requirement: Streaming pauses during command exchanges
Before exchanging commands with the Master, the app SHALL send `#D00`, wait 150 ms and discard what
was left, and SHALL send `#D01` only after every queued command has finished. While exchanging, the
lack of frames SHALL NOT restart the handshake, and the last values SHALL stay on screen.

#### Scenario: Batch of commands
- **WHEN** 18 commands are queued together
- **THEN** streaming stops once, the commands run one after another and streaming resumes once

#### Scenario: Long exchange
- **WHEN** an exchange takes more than 3 seconds
- **THEN** the app does not identify the ECU again

#### Scenario: Link lost while paused
- **WHEN** the connection is lost during an exchange
- **THEN** every pending command fails and the next connection starts with the handshake
