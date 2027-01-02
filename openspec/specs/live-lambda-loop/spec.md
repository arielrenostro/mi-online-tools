# live-lambda-loop Specification

## Purpose

Lets the user open or close the lambda loop of the Master ECU from the ECU screen, without editing the
map and without saving anything to the ECU memory.

## Requirements

### Requirement: Loop actions
While the Master is streaming, the ECU screen SHALL offer "Abrir malha" and "Fechar malha" in a
"Malha lambda" section, both always together. The section SHALL NOT show whether the loop is open or
closed, and SHALL state that the loop returns to normal when the ECU is restarted.

#### Scenario: Streaming
- **WHEN** the Master is streaming
- **THEN** both buttons are shown, whatever was sent before

#### Scenario: No data
- **WHEN** the Master is connected but not streaming data
- **THEN** neither button is shown

#### Scenario: Command in progress
- **WHEN** a loop command is waiting for its turn or for its answer
- **THEN** the section says it is sending and shows neither button

### Requirement: Opening needs confirmation
The app SHALL send nothing for "Abrir malha" until the user confirms a dialog saying that the ECU stops
correcting the mixture, that running this way can be dangerous and that restarting the ECU restores
the loop. "Fechar malha" SHALL be sent without confirmation.

#### Scenario: Confirmed
- **WHEN** the user taps "Abrir malha" and confirms
- **THEN** the app sends `#D06`

#### Scenario: Dismissed
- **WHEN** the user closes the confirmation
- **THEN** nothing is sent

#### Scenario: Data stops with the confirmation open
- **WHEN** the Master stops streaming data while the confirmation is open
- **THEN** the confirmation closes, nothing is sent and it does not reopen by itself

#### Scenario: Closing the loop
- **WHEN** the user taps "Fechar malha"
- **THEN** the app sends `#D05`

### Requirement: The echo is the result
The app SHALL report success only when the ECU echoes the command, as a toast naming the action, and
SHALL NOT use telemetry to confirm it. Without the echo it SHALL report, as an error toast, that it is
unknown whether the command was applied, and SHALL NOT send it again by itself.

#### Scenario: Echo received
- **WHEN** the ECU echoes `#D06` or `#D05`
- **THEN** a toast says the open or close command was accepted

#### Scenario: No echo
- **WHEN** no echo arrives within 3 seconds
- **THEN** an error toast says the ECU did not answer and the result is unknown

#### Scenario: Link lost
- **WHEN** the connection to the Master drops before the echo
- **THEN** an error toast says the result is unknown and the command is not resumed on reconnection

### Requirement: Loop commands share the exchange queue
Loop commands SHALL run through the same queue as every other command, with the streaming paused, and
the app SHALL NOT send the write-on-memory command for them.

#### Scenario: During a map reading
- **WHEN** the user sends a loop command while a map is being read
- **THEN** it runs after the reading, in the same pause

### Requirement: Simulated loop commands
The simulator SHALL echo the open and close commands.

#### Scenario: Open in the simulator
- **WHEN** the user confirms "Abrir malha" with the simulator active
- **THEN** the success toast is shown
