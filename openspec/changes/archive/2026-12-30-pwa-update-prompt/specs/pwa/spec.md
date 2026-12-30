# Spec Delta

## MODIFIED Requirements

### Requirement: Offline app shell
A service worker (Workbox `generateSW`, `registerType: 'prompt'`) SHALL precache the built
assets (HTML, JS, CSS, icons) so the app loads with no network after the first visit.

#### Scenario: Reopening offline
- **WHEN** the user has loaded the app once and later opens it with no network
- **THEN** the app loads normally and restores the persisted session

## REMOVED Requirements

### Requirement: Automatic updates
**Reason**: The silent update left open apps on an old version without telling the user.
**Migration**: Replaced by the update prompt requirements below.

## ADDED Requirements

### Requirement: Update detection
The app SHALL look for a new version when it opens, when it returns to the foreground and every hour
while open. A failed check SHALL be silent.

#### Scenario: Deploy while the app is open
- **WHEN** a new version is deployed and the open app returns to the foreground
- **THEN** the new version is downloaded and the update dialog appears

#### Scenario: Offline
- **WHEN** a check runs with no network
- **THEN** nothing is shown and the app keeps working

### Requirement: Update dialog
When a new version is ready, the app SHALL show a dialog on any screen, including full screen and with
the ECU connected, offering "Atualizar agora" and "Depois". The new version SHALL NOT take over an open
app before the user accepts.

#### Scenario: Accept
- **WHEN** the user chooses "Atualizar agora"
- **THEN** the app reloads on the new version

#### Scenario: Postpone
- **WHEN** the user chooses "Depois" or dismisses the dialog
- **THEN** the app stays on the current version and the dialog does not return until the app is loaded again

#### Scenario: All windows closed
- **WHEN** the user closes every app window without accepting and opens the app later
- **THEN** the app may open directly on the new version

### Requirement: Update warnings
The update dialog SHALL state what the reload interrupts.

#### Scenario: ECU connected
- **WHEN** the dialog is shown with an active connection
- **THEN** it warns that updating drops the connection

#### Scenario: Recording
- **WHEN** the dialog is shown while recording or paused
- **THEN** it also warns that the recording will be closed

#### Scenario: Accept while recording
- **WHEN** the user accepts the update while recording
- **THEN** the captured rows are saved before the reload and the recording is listed as closed

#### Scenario: Idle
- **WHEN** the dialog is shown with no connection and no recording
- **THEN** it shows no interruption warning
