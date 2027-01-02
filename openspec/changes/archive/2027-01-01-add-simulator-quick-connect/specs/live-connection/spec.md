## MODIFIED Requirements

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

### Requirement: Bridge connection opens from ECU or Painéis
The app SHALL open the bridge WebSocket (`wss://192.168.4.1/ws`) only when the user enters the ECU
screen or Painéis, and SHALL keep it open while the user visits other screens. An attempt the user
cancelled SHALL NOT restart just by entering those screens again. While the simulator is enabled the
app SHALL NOT open the bridge WebSocket.

#### Scenario: Using only files
- **WHEN** the user works only with Início, Mapas, Datalog or Ajustes
- **THEN** no connection to the bridge is attempted

#### Scenario: Leaving the screen
- **WHEN** the user moves to another screen while connected
- **THEN** the connection stays open and no `disconnect` command is sent

#### Scenario: Reopening on the ECU screen with the simulator enabled
- **WHEN** the app is reopened on the ECU screen or Painéis with the simulator enabled
- **THEN** only the simulator starts, with no attempt to reach the real bridge

## ADDED Requirements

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
