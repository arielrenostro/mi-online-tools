# Spec Delta

## MODIFIED Requirements

### Requirement: Screen anatomy
Every Mapa tab that edits values SHALL show, in this order, the map toolbar, the editable content and
the tab's extra sections. A tab with several items SHALL show the item menu of `design-system` at the
left of all of them on a wide screen and above the toolbar on a narrow one. The menu, the tools line
and the place of the chart SHALL follow `design-system`.

#### Scenario: VE
- **WHEN** the user opens "Mapa VE" in Combustível
- **THEN** it shows the menu, the toolbar, then the reference section and the edited map with its
  tools line, then the correction

#### Scenario: Phone
- **WHEN** the screen is narrow and the user scrolls down
- **THEN** the item strip scrolls away and the toolbar stays visible
