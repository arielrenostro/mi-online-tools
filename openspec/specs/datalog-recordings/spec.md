# datalog-recordings Specification

## Purpose

Defines the "Gravações" screen, opened from Telemetria, with the current recording on top and the
recorded files below, as on the Android app.

## Requirements

### Requirement: Gravações screen
The "Gravações" screen SHALL show a "Gravação atual" block with the recording controls and, below it,
the "Datalogs gravados" list. It SHALL NOT require a map, a log or a connection to be opened. It SHALL
be the only place to stop a recording; Painéis also offers starting, pausing and resuming (see
`app-shell`).

#### Scenario: Idle and streaming
- **WHEN** no recording is open and the Master is streaming
- **THEN** "Iniciar" is enabled and the screen says "Nenhuma gravação em andamento"

#### Scenario: Idle without connection
- **WHEN** no recording is open and the Master is not streaming
- **THEN** "Iniciar" is disabled and the screen says a connection is needed or, with automatic
  recording on, that recording will start by itself

#### Scenario: Recording
- **WHEN** a recording is open
- **THEN** the block shows "Pausar" or "Retomar", "Parar", elapsed time and size, with a blinking red
  dot while recording

### Requirement: Recording mark on every screen
While a recording is writing, a blinking red dot SHALL be shown at the top of every screen, including
Painéis in immersive mode or with the navigation hidden.

#### Scenario: Driving on Painéis
- **WHEN** a recording is writing and Painéis is in immersive mode
- **THEN** the dot is visible

### Requirement: List of recordings
The list SHALL show, most recent first, each recording's file name (keeping its end visible), size in
MB (1 000 000 bytes, two decimals) and duration as `mm:ss`. The recording in progress SHALL be marked
as such and have no actions. Listing SHALL NOT read the rows of the recordings.

#### Scenario: After recording
- **WHEN** the user stops a recording
- **THEN** it is first in the list, with duration (without pauses and losses) and size

#### Scenario: No recordings
- **WHEN** nothing has been recorded
- **THEN** the list says "Nenhum datalog gravado ainda"

### Requirement: Open a recording
"Abrir" SHALL add the recording to the Datalog logs through the same path as importing a file, keeping
it in the list.

#### Scenario: Opening twice
- **WHEN** an already opened recording is opened again
- **THEN** the app says the log is already loaded

### Requirement: Share a recording
"Compartilhar" SHALL offer the CSV file to the system share sheet and, where files cannot be shared,
download it.

#### Scenario: Phone
- **WHEN** the user shares on a browser that shares files
- **THEN** the share sheet opens with the CSV

#### Scenario: Share refused again
- **WHEN** the browser refuses the share of an already prepared file
- **THEN** the file is downloaded

#### Scenario: Desktop without sharing
- **WHEN** the browser cannot share files
- **THEN** the file is downloaded

### Requirement: Delete a recording
"Apagar" SHALL ask for confirmation, naming the file, and SHALL NOT remove a log already opened from
it.

#### Scenario: Cancel
- **WHEN** the user does not confirm
- **THEN** the recording stays
