## ADDED Requirements

### Requirement: Dashboards persist
The user's dashboards, their order and the active one of each orientation SHALL survive reloads and
app updates. A stored dashboard or widget that cannot be read SHALL be dropped without losing the
others.

#### Scenario: One damaged widget
- **WHEN** the stored data has a widget overlapping another
- **THEN** that widget is dropped and every dashboard loads
