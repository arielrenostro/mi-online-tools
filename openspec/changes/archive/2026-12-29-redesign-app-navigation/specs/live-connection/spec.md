# Spec Delta

## ADDED Requirements

### Requirement: Bridge connection opens from ECU or Painéis
The app SHALL open the bridge WebSocket (`wss://192.168.4.1/ws`) only when the user enters the ECU
screen or Painéis, and SHALL keep it open while the user visits other screens. An attempt the user
cancelled SHALL NOT restart just by entering those screens again.

#### Scenario: Using only files
- **WHEN** the user works only with Início, Mapas, Datalog or Ajustes
- **THEN** no connection to the bridge is attempted

#### Scenario: Leaving the screen
- **WHEN** the user moves to another screen while connected
- **THEN** the connection stays open and no `disconnect` command is sent

### Requirement: Connection progress on the ECU screen
While the bridge has not yet answered, or reports `connecting` or `reconnecting`, the ECU screen SHALL
show the progress inline, with a way out, without blocking navigation.

#### Scenario: Entering the screen
- **WHEN** the user enters the ECU screen and the bridge has not answered
- **THEN** a connecting indication and "Cancelar" are shown

#### Scenario: Bridge reconnecting to the Master
- **WHEN** the bridge reports `reconnecting`
- **THEN** the screen says it is reconnecting, the retry time when given, and offers "Desconectar"

#### Scenario: Cancelling
- **WHEN** the user cancels
- **THEN** attempts stop and a "Conectar" action is offered

### Requirement: ECU screen content
The ECU screen SHALL show, in this order: connection state and details, messages, the device search or
pairing when applicable, the connection help, the engine phase when connected, and the connection
buttons last.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the screen shows the details, then "Fase", then "Desconectar" and "Esquecer"

## MODIFIED Requirements

### Requirement: Master device selection
The app SHALL let the user search for Bluetooth devices, connect to one, disconnect and forget it,
following the states reported by the bridge.

#### Scenario: First use
- **WHEN** the bridge reports `idle`
- **THEN** the user can search and see each device with name, address and signal strength, and
  connect by choosing one

#### Scenario: Connected
- **WHEN** the bridge reports `connected`
- **THEN** the ECU screen shows the device name, the amount of data received and the receive rate, and
  offers the disconnect and forget actions

### Requirement: Bridge simulator
The app SHALL offer a simulator that stands in for the bridge and the Master ECU, clearly marked while
active and usable offline.

#### Scenario: Starting the simulator
- **WHEN** the user chooses the simulator from the ECU screen
- **THEN** search, pairing and connection work without any hardware

#### Scenario: Replaying a log
- **WHEN** the simulated Master receives the start-streaming command
- **THEN** it replays the frames of a bundled log, keeping the recorded interval between rows, or
  100 ms when the log has no `Timestamp` column

### Requirement: Connection help while disconnected
While there is no connection to the bridge, the ECU screen SHALL show a help card telling the user
to join the WiFi network "Master Injection WiFi Bridge" and to install the certificate, with a
download link.

#### Scenario: No connection
- **WHEN** the user is on the ECU screen and the bridge is not connected
- **THEN** the card is shown, titled "Como conectar"

#### Scenario: Bridge connected
- **WHEN** the bridge has answered, whatever the state of the Master
- **THEN** the card is not shown

#### Scenario: Attempt fails
- **WHEN** the socket cannot be opened
- **THEN** the card is titled "Não foi possível conectar" while the app keeps retrying

#### Scenario: Installing the certificate
- **WHEN** the user reads the card
- **THEN** it offers the download link for `http://192.168.4.1/ca.crt`, the address to copy, the
  iPhone steps (including enabling full trust), the Android steps, and a link to
  `https://192.168.4.1/` to verify

## REMOVED Requirements

### Requirement: Bridge connection opens only from the live section
**Reason**: The live section was split into ECU and Painéis.
**Migration**: See "Bridge connection opens from ECU or Painéis".

### Requirement: Connecting overlay
**Reason**: A screen dedicated to the connection has nothing to block.
**Migration**: See "Connection progress on the ECU screen".

### Requirement: Page buttons come last
**Reason**: The content moved to the ECU screen.
**Migration**: See "ECU screen content".
