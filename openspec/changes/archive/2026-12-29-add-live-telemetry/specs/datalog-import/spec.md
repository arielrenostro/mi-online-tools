# Spec Delta

## ADDED Requirements

### Requirement: Load and knock signals
Importing a datalog CSV SHALL read, when present, the `Load %` column as "Load" (integer, %) and the
`Knock` column as "Knock" (integer, no unit). Both SHALL be optional, like the other optional
signals.

#### Scenario: Log with the columns
- **WHEN** a row has `Load %` 32 and `Knock` 0
- **THEN** that row's Load is 32 % and Knock is 0, and both are listed among the log's signals

#### Scenario: Column missing or invalid
- **WHEN** a column is absent or a row's field is not numeric
- **THEN** the log or row is kept, only without that signal

## MODIFIED Requirements

### Requirement: Related signals are listed together
Every place that lists the available signals — the Dashboard cards, the Gráficos signal sidebar and
signal picker, and the Dados columns and column menu — SHALL list them in one shared order in which
related signals are adjacent, regardless of the order in which the CSV columns appear or in which a
log was saved. The groups, in order, are:

1. RPM, MAP, Boost, Boost Target, Delta Boost Target, Load
2. Pedal, dACC
3. Lambda 1, Lambda Target, Delta Lambda 1 Target, Lambda Corr, Lambda Loop
4. VE, VE Lambda, VE Lambda Corrigido
5. Inj. Pulse, Inj. DT, Inj. Efetivo, Inj. Utiliz.
6. Ign. Adv., Knock
7. CLT, IAT
8. Batt Volt., ACP, Pressão Óleo
9. KM/H, Marcha
10. Potência, Torque

A signal that is not available (a log without its column, or a runtime signal without its inputs)
is simply absent from the list; the others keep their relative order. A signal not named above is
listed after all the named ones.

#### Scenario: VE signals are adjacent
- **WHEN** the user opens any signal list with VE, VE Lambda and VE Lambda Corrigido available
- **THEN** those three appear consecutively, in that order

#### Scenario: Target deltas sit beside what they compare
- **WHEN** the user opens any signal list of a log with all the signals
- **THEN** Delta Boost Target is listed right after Boost Target, and Delta Lambda 1 Target right after
  Lambda Target

#### Scenario: Runtime signals sit with their group
- **WHEN** the Constantes-derived signals are available
- **THEN** VE Lambda Corrigido is listed right after VE Lambda, and Potência and Torque are
  listed together after the other signals' groups, not mixed into them

#### Scenario: Log saved before the grouped order existed
- **WHEN** a log restored from a previous session had its signals stored in a different order
- **THEN** the lists still show the grouped order

#### Scenario: Missing signal does not break its group
- **WHEN** a log has no Inj. DT column
- **THEN** the injection group shows Inj. Pulse and Inj. Utiliz. adjacent, with no gap or placeholder
