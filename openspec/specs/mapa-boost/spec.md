# mapa-boost Specification

## Purpose

The boost control tab of Mapa, where the target pressures and the settings of the boost valve are
edited.

## Requirements

### Requirement: Chart scale of the pressure per RPM
The graph of a pressure per RPM SHALL be scaled by the points below 9999, from 0 to at least 250 kPa.
A point of 9999 SHALL be drawn at the top, hollow, with dashed segments, and SHALL keep its number in
the table and the tooltip.

#### Scenario: Mixed limits
- **WHEN** four points hold 150 to 200 and the others 9999
- **THEN** the four are apart from each other and the others sit at the top

### Requirement: Boost tab
Mapa SHALL have a "Boost" tab between Lambda and "Ajustes do motor", with the items "Por marcha",
"Por rotação", "Overboost" and "Controle", in that order, in a menu that follows `design-system`. The
tab SHALL open the item last used, or "Por marcha". Each item SHALL open with or without content.

#### Scenario: First visit
- **WHEN** the user opens Boost for the first time
- **THEN** "Por marcha" is shown and the menu has four items

#### Scenario: Nothing loaded
- **WHEN** no map is imported or read
- **THEN** the four items can be opened and edited

### Requirement: Item actions
Each item SHALL follow `mapa-layout`, with its own toolbar and undo history acting only on its own
values.

#### Scenario: Writing one item
- **WHEN** "Controle" and "Por marcha" have edits and the user writes on "Controle"
- **THEN** only the control positions are written

### Requirement: Target pressure table
"Por marcha" SHALL show a table in kPa with the rows 6ª, 5ª, 4ª, 3ª, 2ª and "N + 1ª", from top to
bottom, and 16 RPM columns. The table, its chart and its reference SHALL be those of the 16x16 map
tabs, with the same shortcuts and behaviour, gears taking the place of the MAP rows. The column
headers SHALL be the RPM axis of the loaded map, or the column number 1 to 16 without one.

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** "N + 1ª" has 150 in every column and 2ª goes from 150 to 170

#### Scenario: Chart
- **WHEN** the user swaps the axes of the chart or chooses 3D
- **THEN** it behaves as on a map tab, naming the gears

#### Scenario: Shortcut from the reference
- **WHEN** the user selects cells in the reference and presses Ctrl+I
- **THEN** the same cells of the edit are raised by 1 %

#### Scenario: Only read from the ECU
- **WHEN** the targets were read and nothing copied
- **THEN** the edit section shows the reference values, editable

### Requirement: Overboost
"Overboost" SHALL hold everything about overboost: a percentage field for each of the six gears, 6ª
first, with the reference beside a differing value, and the curve "Pressão overboost".

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the six fields show 100 and the 16 points of the curve read 9999

### Requirement: Pressure per RPM
"Por rotação" SHALL show the curve "Pressão normal". It and "Pressão overboost" SHALL be in kPa, with
16 points each as a vertical table and a graph. The RPM column SHALL NOT be editable and SHALL follow
the same rule as the target table.

#### Scenario: Two curves
- **WHEN** the user changes a point of "Pressão overboost"
- **THEN** "Pressão normal" does not change

### Requirement: Unlimited pressure
A pressure per RPM SHALL be shown and edited as its number, 9999 included, which does not limit the
gear target.

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the 16 points of each curve read 9999

### Requirement: Control fields
"Controle" SHALL show "Max. Pressão" (kPa), "TPS Contr. Boost" (%, one decimal), "Freq. da Válvula" (Hz),
"Ganho P" (‰ x Erro), "Ganho I" (‰ x s x Erro) and "Máx. Ação de I" (‰). The valve frequency SHALL be
a choice among 50,0, 25,0, 16,7, 12,5, 10,0, 8,3, 7,1, 6,3, 5,6 and 5,0. "Max. Pressão" SHALL say
that reaching it opens the N75 valve fully, for safety. The fields SHALL be in the blocks "Segurança"
("Max. Pressão"), "Válvula" (TPS and frequency) and "Ganhos do controle" (P, I and maximum I action):
the first two in one column and the third beside it on a wide screen, all in one column otherwise. The
menu thumbnail of "Controle" SHALL be an icon.

#### Scenario: Sample map
- **WHEN** the sample map is being edited
- **THEN** the fields show 170, 27, 12,5, 80, 15 and 100
