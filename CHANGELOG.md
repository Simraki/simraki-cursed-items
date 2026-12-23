# Changelog

## 1.0.0 - 2026-12-23

- Fix players being unable to edit cursed items that are not attuned
- Only GM can change the curse stage
- Prevent breaking attunement by clearing the item's attunement type
- Keep the curse section available to the GM when the item is no longer magical
- Keep the curse field visible while a description is being edited
- Keep the curse description expanded after the sheet re-renders
- Show the 'Curse Effect' checkbox only for effects on items that can be cursed
- Mark cursed effects in Visual Active Effects with a badge and a tooltip tag, colored by curse stage
- Add a curse icon with a tooltip to the inventory and container contents on dnd5e sheets, with a setting to turn it off
- Make the messages about blocked actions neutral
- Only GM can edit the curse description
- Prevent putting an equipped or attuned cursed item into a container, if unequipping or breaking attunement is blocked
- Add hints to the settings that prevent unequipping and breaking attunement
- Warn in the console when the expected sheet blocks are not found
- Tidy5e: GM can edit the curse description, links in it work, and secret blocks are hidden from non-owners
- Tidy5e: show the curse stage for tools, containers and items without the 'Magical' property
- Tidy5e: add a curse icon to the inventory and container contents

## 0.3.0 - 2026-10-24

- Bump to Foundry 14 + DnD 6
- Remove 'Loot' from valid types
- Fix Tidy5E support
- Hide 'Cursed Effect' checkbox from non-GM

## 0.2.1 - 2026-07-21

- Upd Tidy5E support

## 0.2.0 - 2026-07-09

- Add Tidy5E support

## 0.1.0 - 2026-04-10

- Curse stages for items
- Dedicated Curse Description section on item sheets
- GM-only curse management with player visibility control
- "Curse Effect" flag for Active Effects
- Automatic hiding of unrevealed cursed effects from players
- World settings to:
    - Block unequipping cursed items
    - Block breaking attunement on cursed items
    - Restrict curses to attuned items only
- Localization-ready architecture
- VAE support
