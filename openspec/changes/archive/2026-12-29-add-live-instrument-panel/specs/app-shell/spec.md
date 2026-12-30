## ADDED Requirements

### Requirement: Navigation hides on Painéis
On Painéis, the navigation, the title bar and the dashboard position indicator SHALL be shown on
entering, on changing dashboard and on any tap, and SHALL hide after 4 seconds without interaction.
Hidden, they SHALL NOT cover any widget. Leaving Painéis SHALL show them.

#### Scenario: Idle
- **WHEN** Painéis stays 4 seconds without a touch
- **THEN** navigation, title bar and indicator disappear and the grid takes their space

#### Scenario: Tap
- **WHEN** the user taps the screen while they are hidden
- **THEN** they reappear and the 4 seconds restart
