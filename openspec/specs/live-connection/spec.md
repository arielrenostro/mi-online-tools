# live-connection Specification

## Purpose
Connects the app to the ESP32 Bluetooth-to-WiFi bridge from the ECU screen, so the Master ECU can be
reached from a phone inside the vehicle.

## Requirements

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
- **THEN** it offers, for every platform, the download link for `http://192.168.4.1/ca.crt` and the
  address to copy, asks to close and reopen the browser after installing, and links to
  `https://192.168.4.1/` to verify that "certificado aceito" appears with no warning
- **AND** the platform instructions are grouped as "iPhone e iPad", "Android" and "Computador",
  each collapsed until the user opens it

#### Scenario: iPhone and iPad
- **WHEN** the user opens "iPhone e iPad"
- **THEN** it says to download with Safari and allow the profile, install it from Ajustes, and turn on
  full trust for "mi-wifi-bridge CA", stating that without this last step HTTPS stays untrusted
- **AND** it says how to clear a security exception accepted earlier (site data in Safari)

#### Scenario: Android
- **WHEN** the user opens "Android"
- **THEN** it says to install the downloaded file as a CA certificate from the security settings,
  that some versions require a screen lock, and to use Chrome because Firefox ignores this CA

#### Scenario: Computer
- **WHEN** the user opens "Computador"
- **THEN** it shows separate steps for Windows and Linux, each with its `certutil` command for
  `mi-wifi-bridge-ca.crt` and a way to copy it, to be run in the folder of the downloaded file
- **AND** it says how to import the file in Firefox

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
