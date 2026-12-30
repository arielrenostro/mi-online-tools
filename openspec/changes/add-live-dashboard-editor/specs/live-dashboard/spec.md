## MODIFIED Requirements

### Requirement: Default dashboards
Each orientation SHALL start with three dashboards, in this order: "Valores" (RPM, MAP, Boost,
Lambda 1, Lambda Target, Lambda Corr, Ign. Adv., CLT, IAT, Batt Volt., Pressão Óleo and Pedal as
values), "Instrumentos" (gauges of RPM and Boost, bars of Lambda 1 and CLT, indicator of Lambda Loop
and value of Batt Volt.) and "Gráficos" (RPM with MAP, Lambda 1 with Lambda Target, and Ign. Adv.).

#### Scenario: First visit
- **WHEN** the user opens Painéis for the first time in portrait
- **THEN** "Valores" is shown

#### Scenario: Grids and widgets
- **WHEN** the default dashboards are shown
- **THEN** their grids are, in portrait and landscape, 2×6 and 4×3, 2×3 and 3×2, and 1×3 and 3×1,
  and every widget is 1×1 with peak markers on and no limit of its own

## ADDED Requirements

### Requirement: Default dashboards are ordinary dashboards
The user SHALL be able to change and delete the default dashboards (see `live-dashboard-editing`).
After the first change to any dashboard, deleted defaults SHALL NOT come back.

#### Scenario: Deleted default
- **WHEN** the user deletes "Gráficos" and reloads the app
- **THEN** "Gráficos" is not shown again

### Requirement: Orientation without dashboards
When the current orientation has no dashboard, Painéis SHALL say so and offer "Criar painel".

#### Scenario: All portrait dashboards deleted
- **WHEN** Painéis is opened in portrait
- **THEN** "Criar painel" is offered and the default dashboards are not shown
