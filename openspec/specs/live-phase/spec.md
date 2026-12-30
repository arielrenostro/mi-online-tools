# live-phase Specification

## Purpose
Lets the user see and invert the engine phase of the Master ECU from the ECU screen, without saving
the change to the ECU memory and without altering any other parameter.

## Requirements

### Requirement: Phase display
While the Master is connected, the ECU screen SHALL show the engine phase reported by the ECU,
in a "Fase" section: `Negativa`, `Positiva` or `—`
when unknown.

#### Scenario: Known phase
- **WHEN** the ECU reports a parameter block with phase value 0 or 1
- **THEN** the section shows `Negativa` or `Positiva` respectively

#### Scenario: Unexpected value
- **WHEN** the block has any other phase value, such as 2
- **THEN** the section shows `—` and inverting is not offered

#### Scenario: Master not connected
- **WHEN** the Master is not connected, even if signal values are still on screen
- **THEN** no phase is shown

#### Scenario: Phase not read yet
- **WHEN** the Master is connected and the phase is unknown
- **THEN** no inversion button is shown, not even disabled

### Requirement: Phase is read from the ECU
The app SHALL request the phase every time streaming starts, and SHALL forget it when the
connection to the Master is lost or its data stops. It SHALL NOT remember a phase across
connections.

#### Scenario: Streaming starts
- **WHEN** the Master answers the handshake
- **THEN** the app requests the parameter block and shows its phase

#### Scenario: Ignition cycled
- **WHEN** the data stops and later resumes
- **THEN** the phase shows `—` in between and is read again

#### Scenario: Read fails
- **WHEN** the request gets no valid answer
- **THEN** the phase shows `—`, the reason is shown and the user can ask to read again

### Requirement: Inversion needs confirmation
The app SHALL offer to invert a known phase and SHALL send nothing until the user confirms. The
confirmation SHALL name the new phase, show the current RPM and state that the change is lost when
the ECU is powered off.

#### Scenario: Confirmed
- **WHEN** the user taps "Inverter" and confirms
- **THEN** the change to the opposite phase starts

#### Scenario: Dismissed
- **WHEN** the user closes the confirmation
- **THEN** nothing is sent

#### Scenario: Change in progress
- **WHEN** a change is being sent
- **THEN** the section indicates it and does not offer another one

### Requirement: Only the phase is written
The app SHALL write only a block built from two consecutive identical reads made for that change,
with nothing but the phase value replaced, and SHALL NOT send the write-on-memory command.

#### Scenario: Normal change
- **WHEN** both reads return the same block
- **THEN** the ECU receives that block with only the phase value changed

#### Scenario: Reads differ
- **WHEN** the two reads return different blocks
- **THEN** nothing is written and the user is told so

#### Scenario: ECU already in the requested phase
- **WHEN** both reads already have the requested phase
- **THEN** nothing is written and the change counts as applied

### Requirement: Result is confirmed by reading back
After writing, the app SHALL wait for the ECU to echo the block, then read the phase again and
report the result from that answer, not from the echo.

#### Scenario: Applied
- **WHEN** the read back has the requested phase
- **THEN** the app shows it and states that it was not saved to memory

#### Scenario: Not applied
- **WHEN** the read back has the previous phase
- **THEN** the app shows the previous phase and states that the ECU kept it

#### Scenario: ECU echoes the write
- **WHEN** the ECU sends the written block back
- **THEN** the app does not take it as confirmation and only then requests the read back

#### Scenario: No echo
- **WHEN** no echo arrives within 2 seconds of the write
- **THEN** no read back is requested, the phase shows `—`, the app states that the result is unknown
  and the user can ask to read again

### Requirement: Failures write nothing further
An answer SHALL be valid only with exactly 16 integer values. On an invalid or missing answer
(2 seconds), or if the connection to the Master is lost or left, the app SHALL abandon the change
and send nothing more for it.

#### Scenario: No answer to a read
- **WHEN** a read before the write gets no answer in 2 seconds
- **THEN** nothing is written and the app reports that the ECU did not answer

#### Scenario: Corrupted answer
- **WHEN** an answer does not have 16 integer values
- **THEN** nothing further is sent and the app reports an invalid answer

#### Scenario: No answer to the read back
- **WHEN** the block was written and the read back fails
- **THEN** the phase shows `—` and the app states that the result is unknown

#### Scenario: Disconnect during a change
- **WHEN** the user disconnects or the link drops before the write
- **THEN** the change is abandoned and is not resumed on reconnection

### Requirement: Simulated phase
The simulator SHALL answer parameter block requests and keep what was written while it is active.

#### Scenario: Invert in the simulator
- **WHEN** the user inverts the phase with the simulator active
- **THEN** the change is confirmed and later reads return the new phase

### Requirement: Phase commands share the exchange queue
Phase reading and inversion SHALL run through the same queue as every other command, with the
streaming paused, keeping their own rules of double read, echo and read back.

#### Scenario: Inversion during a map reading
- **WHEN** the user confirms an inversion while a map is being read
- **THEN** the inversion runs after the reading, in the same pause
