## MODIFIED Requirements

### Requirement: Limits and alarm
Gauge and bar SHALL draw a low zone and a high zone independently, each only when that limit exists.
Value, gauge and bar SHALL use the alarm appearance while the value is at or beyond a limit or the
signal is flagged by an alarm. Indicator and graph SHALL use it only when the signal is flagged.
A signal is flagged while a triggered, non-silenced alarm has a condition on it. A limit of the
widget's own SHALL take precedence; without it, an enabled alarm with exactly one condition provides
the high limit (`>`, `>=`) or the low limit (`<`, `<=`) of its signal, the most restrictive one when
there are several, regardless of its duration or silencing.

#### Scenario: Only a high limit
- **WHEN** a widget has only a high limit
- **THEN** only the high zone is drawn and the value at or above it is shown in alarm

#### Scenario: Limit from an alarm
- **WHEN** an enabled alarm is CLT > 100 and a CLT gauge has no high limit of its own
- **THEN** the gauge draws the high zone from 100

#### Scenario: Combined alarm
- **WHEN** an alarm of two conditions triggers
- **THEN** both signals are flagged, and no zone comes from it
