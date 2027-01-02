# live-connection Specification

## Purpose
Connects the app to the Master ECU from the ECU screen, through the ESP32 Bluetooth-to-WiFi bridge or
directly by Bluetooth serial, so it can be reached from a device inside the vehicle.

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

#### Scenario: Not yet connected
- **WHEN** the bridge reports `idle`, `scanning`, `connecting` or `pairing`
- **THEN** neither "Desconectar" nor "Esquecer" is shown

### Requirement: Device search
The app SHALL search only when the user asks, and SHALL list each device found once, as results
arrive, with the strongest signal first, inside a "Dispositivos" section that holds the search action.

#### Scenario: Before searching
- **WHEN** the bridge is `idle` and nothing was searched
- **THEN** the section says to search for the Master and offers "Buscar"

#### Scenario: Searching
- **WHEN** the user taps "Buscar" while the bridge is `idle`
- **THEN** a searching indication replaces the search action, and devices appear as they are found but
  cannot be chosen until the search ends

#### Scenario: Repeated or unnamed device
- **WHEN** the same address is reported again, or a device has no name
- **THEN** the list keeps one entry per address, updates its name when one arrives, and shows the
  address for an unnamed device

#### Scenario: Nothing found
- **WHEN** the search ends with no device
- **THEN** the app states that none was found and offers to search again

#### Scenario: Failed attempt
- **WHEN** a connection or pairing fails or is cancelled
- **THEN** the devices already found are still listed and can be chosen

#### Scenario: After a connection
- **WHEN** the Master was connected and is then disconnected or forgotten
- **THEN** the section shows no old result

### Requirement: Pairing
The app SHALL present each pairing request in a single card naming the device, send the user's answer,
and offer exactly one way to give up.

#### Scenario: PIN or passkey entry
- **WHEN** the request is of kind `pin` or `passkey_entry`
- **THEN** the app asks for the value in a labelled field and keeps what was typed until the request
  ends

#### Scenario: Code confirmation or display
- **WHEN** the request is of kind `confirm` or `passkey_display`
- **THEN** the app shows the code with the actions allowed for that kind

#### Scenario: Answer sent
- **WHEN** the user has sent an answer and the bridge has not moved on
- **THEN** the card shows that pairing is in progress and the answer cannot be sent twice

#### Scenario: Waiting for the request
- **WHEN** the bridge reports `pairing` and no request has arrived
- **THEN** a progress indication and "Cancelar" are shown

#### Scenario: User gives up
- **WHEN** the user taps "Cancelar" or "Recusar"
- **THEN** the pairing is refused and no error message is shown for it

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
active and usable offline. It SHALL offer two ways to start it: the full flow, with the same search,
pairing and connection steps as the real bridge, and skipping straight to the simulated Master already
connected.

#### Scenario: Asking how to start
- **WHEN** the user chooses "Usar o simulador" on the simulator card
- **THEN** the card asks "Como quer começar?" and offers "Fluxo completo", "Pular para conectado" and
  "Cancelar", and the simulator is not started yet

#### Scenario: Giving up on the question
- **WHEN** the user taps "Cancelar", or leaves the ECU screen and returns, without choosing
- **THEN** the card offers "Usar o simulador" again and the simulator stays off

#### Scenario: Starting the simulator
- **WHEN** the user chooses "Fluxo completo"
- **THEN** the simulator starts with no Master connected, and search, pairing and connection work
  without any hardware

#### Scenario: Skipping to connected
- **WHEN** the user chooses "Pular para conectado"
- **THEN** the simulated Master is connected without search, device choice or PIN, and the app talks to
  it as it does after the full flow

#### Scenario: Disconnecting after skipping to connected
- **WHEN** the user disconnects the Master after skipping to connected, then searches and chooses the
  simulated Master again
- **THEN** it connects without asking for the PIN, which is asked again only after "Esquecer"

#### Scenario: Where it is offered
- **WHEN** the simulator is not active and no Master is connected, connecting, pairing or being
  searched for
- **THEN** the ECU screen shows a card that explains the simulator and offers "Usar o simulador"

#### Scenario: While active
- **WHEN** the simulator is active and the app is off, idle or connected
- **THEN** the card says the values are simulated and offers "Sair do simulador"

#### Scenario: Marked everywhere
- **WHEN** the simulator is active, on any screen, including immersive mode
- **THEN** a "Simulador" mark is visible

#### Scenario: Pairing in the simulator
- **WHEN** the simulator asks for the PIN
- **THEN** the pairing card states that the simulator PIN is 1234

#### Scenario: Leaving the simulator
- **WHEN** the user taps "Sair do simulador"
- **THEN** the simulated values are cleared and the app is left disconnected, offering "Conectar",
  without trying to reach the real bridge

#### Scenario: Replaying a log
- **WHEN** the simulated Master receives the start-streaming command
- **THEN** it replays the frames of a bundled log, keeping the recorded interval between rows, or
  100 ms when the log has no `Timestamp` column

### Requirement: Connection help while disconnected
In "Ponte WiFi" mode, while the app is off or trying to reach the bridge, the ECU screen SHALL show a help card telling the
user to join the WiFi network "Master Injection WiFi Bridge" and to install the certificate, with a
download link.

#### Scenario: No connection
- **WHEN** the user is on the ECU screen and the bridge is not connected
- **THEN** the card is shown, titled "Como conectar"

#### Scenario: Bridge connected
- **WHEN** the bridge has answered, whatever the state of the Master
- **THEN** the card is not shown

#### Scenario: Bridge reached but unusable
- **WHEN** another device has taken over the bridge, or its protocol version is incompatible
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
screen or Painéis in "Ponte WiFi" mode, on their own only after the bridge has answered once on this
device, and SHALL keep it open while the user visits other screens. An attempt the user
cancelled SHALL NOT restart just by entering those screens again. While the simulator is enabled the
app SHALL NOT open the bridge WebSocket.

#### Scenario: Never connected to the bridge
- **WHEN** the user enters the ECU screen or Painéis and the bridge has never answered on this device
- **THEN** no connection is attempted and the ECU screen offers "Conectar"

#### Scenario: Used the bridge before
- **WHEN** the bridge has answered before and the user enters the ECU screen or Painéis
- **THEN** the app connects without asking

#### Scenario: Using only files
- **WHEN** the user works only with Início, Mapas, Datalog or Ajustes
- **THEN** no connection to the bridge is attempted

#### Scenario: Leaving the screen
- **WHEN** the user moves to another screen while connected
- **THEN** the connection stays open and no `disconnect` command is sent

#### Scenario: Reopening on the ECU screen with the simulator enabled
- **WHEN** the app is reopened on the ECU screen or Painéis with the simulator enabled
- **THEN** only the simulator starts, with no attempt to reach the real bridge

### Requirement: Connection progress on the ECU screen
While the bridge has not yet answered, or reports `connecting` or `reconnecting`, the ECU screen SHALL
show the progress once, in the state card, with one way out, without blocking navigation.

#### Scenario: Entering the screen
- **WHEN** the app is trying to reach the bridge and it has not answered
- **THEN** a connecting indication and "Cancelar" are shown

#### Scenario: Bridge connecting to the Master
- **WHEN** the bridge reports `connecting`
- **THEN** the screen names the device and offers only "Cancelar", which stops the attempt without
  asking for confirmation

#### Scenario: Bridge reconnecting to the Master
- **WHEN** the bridge reports `reconnecting`
- **THEN** the screen says it is reconnecting, the retry time when given, and offers "Desconectar" and "Esquecer"

#### Scenario: Cancelling
- **WHEN** the user cancels the attempt to reach the bridge
- **THEN** attempts stop and a "Conectar" action is offered

### Requirement: ECU screen content
The ECU screen SHALL show a state card first, with the connection mode choice at its top when offered, and only what belongs to the current step: device
search, pairing, ECU adjustments and connection help. An action that does not apply to the current state
SHALL be hidden rather than disabled. Disconnect and forget SHALL be inside the state card, and the
simulator card SHALL be at the end of the screen.

#### Scenario: Connected
- **WHEN** the Master is connected
- **THEN** the state card holds the connection details, "Desconectar" and "Esquecer", then comes
  "Ajustes na ECU", with "Fase" and "Malha lambda", and last the simulator card when the simulator is active

#### Scenario: Disconnected from the bridge
- **WHEN** the app is off or trying to reach the bridge and the simulator is not active
- **THEN** the screen shows the state card, the help of the chosen mode, then the simulator card

#### Scenario: One statement of the state
- **WHEN** any state is shown
- **THEN** each link is described once, in its row of the state card, with an error message inside
  the same card

### Requirement: Two links shown separately
In "Ponte WiFi" mode the state card of the ECU screen SHALL always show two rows, "Ponte" (app to bridge) and "Master"
(bridge to ECU), in this order, each with a text and a mark distinguishable by shape, not by color
alone. The marks SHALL be an empty ring (not reached), a spinner (in progress), a check (connected)
or an alert (needing attention).

#### Scenario: Bridge not reached
- **WHEN** the app is off
- **THEN** "Ponte" reads "Desconectada" and "Master" reads "Aguardando a ponte", both with an empty ring

#### Scenario: Reaching the bridge
- **WHEN** the app is trying to open the connection to the bridge
- **THEN** "Ponte" reads "Conectando…" with a spinner and "Master" reads "Aguardando a ponte"

#### Scenario: Bridge unusable
- **WHEN** another device has taken over the bridge, or its protocol version is incompatible
- **THEN** "Ponte" reads "Outro aparelho assumiu" or "Versão incompatível" with an alert, and "Master"
  reads "Aguardando a ponte"

#### Scenario: Bridge without a Master
- **WHEN** the bridge reports `idle`
- **THEN** "Ponte" reads "Conectada" with a check and "Master" reads "Nenhuma conectada" with an empty
  ring

#### Scenario: Working on the Master
- **WHEN** the bridge reports `scanning`, `connecting`, `pairing` or `reconnecting`
- **THEN** "Ponte" reads "Conectada" and "Master" says which of these is happening, naming the device
  when one is involved, with an alert for `reconnecting` and a spinner otherwise

#### Scenario: Master connected
- **WHEN** the bridge reports `connected`
- **THEN** "Ponte" reads "Conectada" and "Master" shows the state of the conversation with the ECU
  (identifying, connected with its model, no data or disconnecting)

#### Scenario: Serial mode
- **WHEN** the mode is "Serial"
- **THEN** the card shows only the "Master" row: "Nenhuma conectada", connecting, reconnecting or the
  state of the conversation with the ECU, without a device name

### Requirement: Enabled simulator connects on reopen
The app SHALL remember that the simulator is enabled and, when reopened, SHALL start it with the
simulated Master connected, on any screen and whichever way it was started before.

#### Scenario: Reload after either way of starting
- **WHEN** the user starts the simulator either way and reloads or reopens the app
- **THEN** the simulator is active and the Master connected, with the "Simulador" mark, without any
  action and without leaving the current screen

#### Scenario: Reload after disconnecting or cancelling inside the simulator
- **WHEN** the user disconnects or forgets the simulated Master, or cancels, without leaving the
  simulator, and reopens the app
- **THEN** the simulator starts connected again

#### Scenario: Reload after leaving the simulator
- **WHEN** the user taps "Sair do simulador" and reopens the app
- **THEN** the simulator is not active and no connection is attempted until the ECU screen or Painéis
  is entered

#### Scenario: Automatic recording
- **WHEN** automatic recording is on and the app is reopened with the simulator enabled
- **THEN** a simulator recording starts when the simulated Master starts streaming

#### Scenario: Preference cannot be saved or read
- **WHEN** the browser refuses local storage or the stored value is not valid
- **THEN** the app starts with the simulator off and otherwise works normally

### Requirement: Connection mode choice
The ECU screen SHALL let the user choose between "Ponte WiFi", the default, and "Serial", and SHALL
remember the choice. Requirements about the bridge, device search and pairing apply to "Ponte WiFi".

#### Scenario: Choosing Serial
- **WHEN** the user chooses "Serial"
- **THEN** any bridge connection or attempt is closed, and nothing connects until the user taps
  "Conectar" or chooses a device

#### Scenario: Reopening the app
- **WHEN** the app is reopened after "Serial" was chosen
- **THEN** "Serial" is still chosen and no connection to the bridge is attempted

#### Scenario: Browser without serial support
- **WHEN** the browser cannot open Bluetooth serial ports
- **THEN** no choice is shown and the app works through the bridge

#### Scenario: Device in play
- **WHEN** a Master is being searched for, connected, connecting, pairing or reconnecting, or the
  simulator is active
- **THEN** the choice is not shown

### Requirement: Direct serial connection
In "Serial" mode the app SHALL talk to the Master through the browser's Bluetooth serial port, without
the bridge, and SHALL keep at most one remembered Master. Pairing is done in the operating system.

#### Scenario: Choosing
- **WHEN** the user taps "Escolher a Master", offered when none is authorized, or "Escolher outro
  dispositivo"
- **THEN** the browser lists the serial devices and the chosen one is connected and remembered, replacing
  any other

#### Scenario: Authorized device ready
- **WHEN** a device is already authorized and nothing is connected or being connected
- **THEN** the "Master" row reads "Pronta para conectar" with a ring with a center dot, "Conectar" connects to it and "Escolher outro dispositivo"
  replaces it

#### Scenario: Closing the list
- **WHEN** the user closes the browser's list without choosing
- **THEN** nothing changes and no error is shown

#### Scenario: Opening the app
- **WHEN** the app is opened with a device authorized and the user enters the ECU screen or Painéis,
  without having switched modes, disconnected or cancelled since
- **THEN** the app connects without asking

#### Scenario: Disconnecting
- **WHEN** the user disconnects or cancels
- **THEN** the port is closed and the app does not reconnect until the user asks

#### Scenario: Forgetting
- **WHEN** the user taps "Esquecer" and confirms
- **THEN** the port is closed and the Master is no longer remembered, and the confirmation says the
  system pairing is kept

### Requirement: All serial ports option
In "Serial" mode the connection help SHALL offer, while nothing is connected or being connected, the
checkbox "Incluir todas as portas COM", off by default and remembered. Off, only Bluetooth serial ports are listed and remembered.

#### Scenario: Checked
- **WHEN** the checkbox is on and the user chooses a Master
- **THEN** every serial port of the computer is listed, and a non-Bluetooth one can be connected and is
  remembered

#### Scenario: Unchecked again
- **WHEN** the remembered port is not a Bluetooth one and the checkbox is turned off
- **THEN** the app does not connect to it by itself

### Requirement: Serial link recovery
In "Serial" mode the app SHALL retry a connection that failed or was lost until the user cancels, and
SHALL treat an open port that delivers nothing for 8 seconds as lost.

#### Scenario: Master out of reach
- **WHEN** the port cannot be opened
- **THEN** a toast says so once and the app keeps trying

#### Scenario: Link dies silently
- **WHEN** nothing arrives for 8 seconds
- **THEN** the app closes the port, shows that it is reconnecting and opens it again

### Requirement: Serial pairing help
In "Serial" mode, while not connected, the ECU screen SHALL show a help card saying to pair the Master
in the device's Bluetooth settings and then choose it in the app.

#### Scenario: Not connected
- **WHEN** the mode is "Serial" and no Master is connected
- **THEN** the card is shown and nothing about the WiFi network or the certificate appears
