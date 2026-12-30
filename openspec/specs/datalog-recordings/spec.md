# datalog-recordings Specification

## Purpose

Defines the "Gravações" list on the Logs tab, where recordings made by the app are opened as logs, exported and deleted.

## Requirements

### Requirement: List of recordings
The Logs tab SHALL show a "Gravações" block below the logs, most recent first, each with start date
and time, duration and size in MB. The recording in progress SHALL be marked as such and have no
actions. Listing SHALL NOT read the rows of the recordings.

#### Scenario: After recording
- **WHEN** the user stops a recording and opens the Logs tab
- **THEN** it is first in the block, with duration (without pauses and losses) and size

### Requirement: Open a recording
"Abrir" SHALL add the recording to the logs through the same path as importing a file, keeping it in
the list.

#### Scenario: Opening twice
- **WHEN** an already opened recording is opened again
- **THEN** the app says the log is already loaded

### Requirement: Export a recording
"Exportar" SHALL offer the CSV file to the system share sheet and, where files cannot be shared,
download it.

#### Scenario: Phone
- **WHEN** the user exports on a browser that shares files
- **THEN** the share sheet opens with the CSV

#### Scenario: Share refused again
- **WHEN** the browser refuses the share of an already prepared file
- **THEN** the file is downloaded

#### Scenario: Desktop without sharing
- **WHEN** the browser cannot share files
- **THEN** the file is downloaded

### Requirement: Delete a recording
Deleting SHALL ask for confirmation and SHALL NOT remove a log already opened from it.

#### Scenario: Cancel
- **WHEN** the user does not confirm
- **THEN** the recording stays
