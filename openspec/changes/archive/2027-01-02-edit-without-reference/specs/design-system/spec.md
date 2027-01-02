# Spec Delta

## MODIFIED Requirements

### Requirement: Subject with several items
A subject made of several related contents (a main table and its tables or curves) SHALL be one tab
with a menu of items, and SHALL NOT use a second level of tabs. Each item of the menu SHALL show a
thumbnail of its content. Each item SHALL read, write and undo only its own content. The tab SHALL
open the item last used.

#### Scenario: Seeing the shapes
- **WHEN** the user opens a tab with a menu of items
- **THEN** every item shows its name and a thumbnail, without being opened

#### Scenario: Item not loaded
- **WHEN** an item has no content yet
- **THEN** it stays in the menu with an empty thumbnail and opens editable
