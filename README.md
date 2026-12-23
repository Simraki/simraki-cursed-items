# Simraki's Cursed Items

![Foundry Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2FSimraki%2Fsimraki-cursed-items%2Fmaster%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.verified&colorB=orange&style=for-the-badge)
![System](https://img.shields.io/badge/System-D%26D%205e-red?style=for-the-badge)

![GitHub issues](https://img.shields.io/github/issues-raw/Simraki/simraki-cursed-items?style=for-the-badge)
![Latest Release Download Count](https://img.shields.io/github/downloads/Simraki/simraki-cursed-items/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)
![Latest Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2FSimraki%2Fsimraki-cursed-items%2Fmaster%2Fmodule.json&label=Latest%20Release&prefix=v&query=$.version&colorB=red&style=for-the-badge)
![GitHub all releases downloads](https://img.shields.io/github/downloads/Simraki/simraki-cursed-items/total?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

**Simraki's Cursed Items** adds support for **cursed items** in **D&D 5e**: hidden curse details,
curse effects, and configurable gameplay restrictions.

---

## Features

- **Curse stages**: No / Unrevealed / Revealed curse  
  (only GM can change the stage)
- **Curse Description** section on item sheets  
  (GM-only until the curse is revealed, only GM can edit it)
- **Cursed Active Effects**  
  Hidden from players until the curse is revealed
- **Gameplay restrictions**
    - Block unequipping cursed items
    - Block breaking attunement
    - Blocked item cannot be put into a container while it is equipped or attuned
- **Curse icon in the inventory** 
  Players see it only for revealed curses. For GM it has a check mark (revealed) or a cross (unrevealed)
- **Visual Active Effects** support  
  Cursed effects get an icon and a tag colored by curse stage

**Details Tab**

<img src="/media/details.webp" />

**Description Tab**

<img src="/media/desc.webp" />


---

## Supported Items

Curses can be applied only to the following item types: Weapon, Equipment, Tool, Consumable, and Container

Requirements:

- Item must be **magical**
- Optional: item must support **attunement**

---

## Settings

| Setting                                       | Description                                         |
|-----------------------------------------------|-----------------------------------------------------|
| Show unrevealed cursed effects                | Show cursed effects even if the curse is unrevealed |
| Show curse icon in the inventory          | Turn inventory icon on or off for everyone      |
| Curses require attunement                     | Only items with attunement can have curses          |
| Prevent unequipping cursed items              | Prevent unequipping cursed items                    |
| Prevent breaking attunement from cursed items | Requires `Curses require attunement` to be on       |

> Note: Existing cursed items without attunement are **not affected** when enabling the attunement requirement.
> The same applies when an item loses its `magical` property: the curse stays active and GM can still manage it.

> Note: Restrictions apply to players only. They do not stop a player from deleting a cursed item or giving it away.

> Note: Curses are hidden only in the interface. All checks run in the player's browser, and the curse stage and
> description are stored in item flags, so a player can read them from the browser console.

---

## Compatibility

- **libWrapper** - required for the effect list filtering
- Visual Active Effects - optional, see below
- Tidy 5e Sheets

### Visual Active Effects

Cursed effects have the D&D 5e curse icon in the top right corner. The effect tooltip has a tag with the curse stage.

- Unrevealed stage - orange
- Revealed stage - red

If `Show unrevealed cursed effects` is on, players also see unrevealed effects, but without the icon and tag.

The icon and tag need the `Curse Effect` checkbox on the effect, and the effect must be on the cursed item itself.

---

## Troubleshooting

- **Curse section not showing on item sheet**
    - Ensure the item has `magical` property. A new curse can only be added to a magic item
    - If `Curses require attunement` is on, the item must also support attunement

- **Players see unrevealed curses**
    - Check the module setting `Show unrevealed cursed effects`

- **How do I hide an effect so it appears cursed?**
    - Mark Active Effect as cursed in its settings window (check `Curse Effect` checkbox).
      The checkbox is available only for effects on items that can be cursed

---

## Other my modules

- **[Simraki's Character Monitor](https://foundryvtt.com/packages/simraki-character-monitor)** - monitoring
  module for D&D5e

---

## License

This package is under an [MIT](LICENSE) license and
the [Foundry Virtual Tabletop Limited License Agreement for module development](https://foundryvtt.com/article/license/).

