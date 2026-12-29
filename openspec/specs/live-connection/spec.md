# live-connection Specification

## Purpose
Connects the app to the ESP32 Bluetooth-to-WiFi bridge from the "Ao vivo" section, so the Master ECU
can be reached from a phone inside the vehicle.

## Requirements

### Requirement: Bridge connection opens only from the live section
The app SHALL open the bridge WebSocket (`wss://192.168.4.1/ws`) only when the user enters the "Ao
vivo" section, and SHALL keep it open while the user visits other sections.

#### Scenario: Using the app without entering the section
- **WHEN** the user opens the app and works only with Mapa or Datalog
- **THEN** no connection to the bridge is attempted

#### Scenario: Leaving the section
- **WHEN** the user moves to another section while connected
- **THEN** the connection stays open and no `disconnect` command is sent

### Requirement: Automatic WebSocket reconnection
The app SHALL reconnect automatically after the WebSocket fails or closes, except when the bridge
closes it with code `4000` or the user cancelled the attempts.

#### Scenario: Bridge goes out of reach
- **WHEN** the socket closes unexpectedly
- **THEN** the app keeps trying until it connects or the user cancels

#### Scenario: Another client takes over
- **WHEN** the socket closes with code `4000`
- **THEN** the app states that another device took over and reconnects only when the user asks

### Requirement: Silent link loss detection
The app SHALL treat an open socket that stops answering as lost and reconnect.

#### Scenario: WiFi drops without closing the socket
- **WHEN** the bridge stops answering for more than 8 seconds
- **THEN** the app drops the socket and starts reconnecting

### Requirement: Connecting overlay
The live section SHALL be blocked by a "connecting" overlay while the bridge has not yet answered and
while the bridge reports `connecting` or `reconnecting`, unless live values were already received. The overlay SHALL always offer a way out.

#### Scenario: Entering the section
- **WHEN** the user enters the section and the bridge has not answered
- **THEN** the content is blocked, a connecting indication is shown and "Cancelar" is available

#### Scenario: Bridge reconnecting to the Master
- **WHEN** the bridge reports `reconnecting`
- **THEN** the overlay shows that it is reconnecting, the retry time when given, and "Desconectar"

#### Scenario: Cancelling
- **WHEN** the user cancels
- **THEN** attempts stop, the overlay closes and a "Conectar" action is offered

#### Scenario: Drop with values on screen
- **WHEN** the connection is lost or the bridge reports `reconnecting` after values were received
- **THEN** no overlay covers the section, the values stay visible and "Cancelar" or "Desconectar" is
  offered on the page

### Requirement: Master device selection
The app SHALL let the user search for Bluetooth devices, connect to one, disconnect and forget it,
following the states reported by the bridge.

#### Scenario: First use
- **WHEN** the bridge reports `idle`
- **THEN** the user can search and see each device with name, address and signal strength, and
  connect by choosing one

#### Scenario: Connected
- **WHEN** the bridge reports `connected`
- **THEN** the status bar shows the device name, the amount of data received and the receive rate, and the section
  offers the disconnect and forget actions in the "Conexão" section

### Requirement: Device search
The app SHALL search only when the user asks, and SHALL list each device found once, as results
arrive, with the strongest signal first.

#### Scenario: Searching
- **WHEN** the user taps "Buscar" while the bridge is `idle`
- **THEN** a searching indication is shown, the search action is disabled and devices appear as they
  are found

#### Scenario: Repeated or unnamed device
- **WHEN** the same address is reported again, or a device has no name
- **THEN** the list keeps one entry per address, updates its name when one arrives, and shows the
  address for an unnamed device

#### Scenario: Nothing found
- **WHEN** the search ends with no device
- **THEN** the app states that none was found and offers to search again

### Requirement: Pairing
The app SHALL present each pairing request and send the user's answer.

#### Scenario: PIN or passkey entry
- **WHEN** the request is of kind `pin` or `passkey_entry`
- **THEN** the app asks for the value and keeps what was typed until the request ends

#### Scenario: Code confirmation or display
- **WHEN** the request is of kind `confirm` or `passkey_display`
- **THEN** the app shows the code with the actions allowed for that kind

### Requirement: Bridge errors and protocol version
The app SHALL show bridge errors as a message in Portuguese chosen by error code, and SHALL refuse a
protocol version other than 1.

#### Scenario: Connection to the device fails
- **WHEN** the bridge sends an `error`
- **THEN** the user sees a message describing it and can try again

#### Scenario: Unsupported version
- **WHEN** a `state` message reports a version other than 1
- **THEN** the app states that the bridge and the app are incompatible and offers no commands

### Requirement: Screen stays on while connected
The app SHALL keep the device screen on while the bridge connection is open.

#### Scenario: Phone left untouched
- **WHEN** the connection is open and the user does not touch the screen
- **THEN** the screen stays on, including after returning from another app

#### Scenario: Unsupported browser
- **WHEN** the browser cannot keep the screen on
- **THEN** the app says so and keeps working

### Requirement: Bridge simulator
The app SHALL offer a simulator that stands in for the bridge and the Master ECU, clearly marked while
active and usable offline.

#### Scenario: Starting the simulator
- **WHEN** the user chooses the simulator from the live section, including from the overlay
- **THEN** search, pairing and connection work without any hardware

#### Scenario: Replaying a log
- **WHEN** the simulated Master receives the start-streaming command
- **THEN** it replays the frames of a bundled log, keeping the recorded interval between rows, or
  100 ms when the log has no `Timestamp` column

### Requirement: Connection help while disconnected
While there is no connection to the bridge, the live section SHALL show a help card telling the user
to join the WiFi network "Master Injection WiFi Bridge" and to install the certificate, with a
download link, both inside the connecting overlay and on the section itself.

#### Scenario: No connection
- **WHEN** the user is in the section and the bridge is not connected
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

### Requirement: Page buttons come last
The live section SHALL group its connection content under "Conexão", after the panel, the signal
list and the engine phase when those are shown, with the connection buttons at the end of the page.
The live status bar SHALL stay at the top.

#### Scenario: Disconnected
- **WHEN** there is no connection to the Master
- **THEN** the page shows "Conexão" with its messages, followed by the buttons

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the order is panel, signals, "Fase" with its button, "Conexão" and then "Desconectar"
  and "Esquecer"
