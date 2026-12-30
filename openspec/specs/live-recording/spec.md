# live-recording Specification

## Purpose

Defines how the app records the live datalog to a CSV compatible with the Android app: manual and automatic control, continuity across reconnections, file format and durability.

## Requirements

### Requirement: Manual recording control
The app SHALL let the user start, pause, resume and stop a recording of the live datalog. Starting
SHALL only be possible while the Master is streaming. Stopping SHALL close the recording at once.

#### Scenario: Recording
- **WHEN** the user starts a recording while the Master is streaming
- **THEN** every following pair of frames adds a row

#### Scenario: Pause
- **WHEN** the recording is paused
- **THEN** no row is added and elapsed time and size stop, until the user resumes

#### Scenario: Stop
- **WHEN** the user stops
- **THEN** the recording is closed and no more rows are added, even with the Master still streaming

#### Scenario: Stop before any row
- **WHEN** a recording is stopped before its first row
- **THEN** nothing is added to the list of recordings

### Requirement: Automatic recording
A setting, off by default, SHALL start a recording when the Master starts streaming. After the user
stops a recording, another one SHALL NOT start by itself until a new voluntary connection, and the
screens SHALL NOT say it will.

#### Scenario: Setting on
- **WHEN** the setting is on and the Master starts streaming with no recording open
- **THEN** a recording starts

#### Scenario: Stopped by the user
- **WHEN** the user stops and the connection drops and comes back by itself
- **THEN** no recording starts

### Requirement: Continuity and end
A recording SHALL continue in the same file across an involuntary loss and reconnection. A voluntary
disconnection (disconnect, forget, cancel, entering or leaving the simulator) SHALL close it.

#### Scenario: Link lost
- **WHEN** the link drops and streaming resumes
- **THEN** rows continue in the same recording, with none for the time without data

#### Scenario: Disconnect
- **WHEN** the user disconnects while recording or paused
- **THEN** the recording is closed

#### Scenario: App closed
- **WHEN** the app is closed or reloaded while recording
- **THEN** on the next opening the recording is listed as closed, with the rows already saved, and is
  not resumed

### Requirement: File format and name
The file SHALL start with the header of the Android app (`DatalogCsv.HEADER`). Each row SHALL be
`<unix_ms>;;<#D01 line>;<#D02 line>` with the tokens as received, pairing the last valid `#D01` with
the next valid `#D02`. The name SHALL be `master_android_log_file_{yyyyMMdd}_{HHmmss}.csv`, local
start time, with `_simulador` before the extension for the simulator and a numeric suffix when the
name exists.

#### Scenario: Reading it back
- **WHEN** a recorded file is imported in the Datalog
- **THEN** it loads with the same values shown live

#### Scenario: Unpaired frame
- **WHEN** a `#D02` arrives with no `#D01` since the previous row
- **THEN** no row is written

### Requirement: Durability
Rows SHALL be saved at most every 1 second and when the app goes to the background. A failure to save
SHALL stop the recording and say so, keeping what was saved.

#### Scenario: Saving hangs
- **WHEN** a save does not finish within 5 seconds (another tab holding the database)
- **THEN** the app says the recording is not being saved and keeps the rows until it can

#### Scenario: No space left
- **WHEN** saving fails
- **THEN** the recording stops, the app shows that it could not save, and the saved part stays listed
