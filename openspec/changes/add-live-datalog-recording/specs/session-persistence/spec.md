## ADDED Requirements

### Requirement: Recordings survive reloads
Recordings SHALL be kept in the browser's storage across reloads and closings, and the app SHALL ask
the browser for persistent storage when recording.

#### Scenario: Reopening
- **WHEN** the app is reopened after recordings were made
- **THEN** they are all listed, without their rows being loaded into memory
