# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
