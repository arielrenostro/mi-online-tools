## ADDED Requirements

### Requirement: Inherited limit hint
An empty low or high limit field SHALL hint the value inherited from the alarms ("do alarme: 100"),
or "sem limite" when there is none.

#### Scenario: Alarm on the signal
- **WHEN** an alarm is CLT > 100 and a CLT widget is edited
- **THEN** the empty high limit field reads "do alarme: 100"
