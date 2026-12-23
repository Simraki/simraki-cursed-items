import { MODULE_ID, SETTING } from './config.js'

function onRenderSettingsConfig(app) {
    if (!game.user.isGM) return

    const requireAttuneInput = app.element?.querySelector(`input[name="${MODULE_ID}.${SETTING.REQUIRE_ATTUNEMENT}"]`)
    const blockBreaksInput = app.element?.querySelector(`input[name="${MODULE_ID}.${SETTING.BLOCK_BREAKS_ATTUNE}"]`)
    if (!requireAttuneInput || !blockBreaksInput) return

    blockBreaksInput.disabled = !requireAttuneInput.checked

    requireAttuneInput.addEventListener('change', (event) => {
        blockBreaksInput.disabled = !event.target.checked
    })
}

export function registerSettings() {
    Hooks.on('renderSettingsConfig', onRenderSettingsConfig)

    game.settings.register(MODULE_ID, SETTING.BLOCK_UNEQUIP, {
        name: `${MODULE_ID}.Settings.BlockUnequip.Name`,
        hint: `${MODULE_ID}.Settings.BlockUnequip.Hint`,
        type: Boolean,
        default: false,
        scope: 'world',
        config: true,
    })

    game.settings.register(MODULE_ID, SETTING.SHOW_UNREVEALED_EFFECTS, {
        name: `${MODULE_ID}.Settings.ShowUnrevealedCursedEffects.Name`,
        hint: `${MODULE_ID}.Settings.ShowUnrevealedCursedEffects.Hint`,
        type: Boolean,
        default: false,
        scope: 'world',
        config: true,
    })

    game.settings.register(MODULE_ID, SETTING.SHOW_INVENTORY_ICON, {
        name: `${MODULE_ID}.Settings.ShowInventoryIcon.Name`,
        hint: `${MODULE_ID}.Settings.ShowInventoryIcon.Hint`,
        type: Boolean,
        default: true,
        scope: 'world',
        config: true,
    })

    game.settings.register(MODULE_ID, SETTING.REQUIRE_ATTUNEMENT, {
        name: `${MODULE_ID}.Settings.RequireAttunement.Name`,
        hint: `${MODULE_ID}.Settings.RequireAttunement.Hint`,
        type: Boolean,
        default: true,
        scope: 'world',
        config: true,
    })

    game.settings.register(MODULE_ID, SETTING.BLOCK_BREAKS_ATTUNE, {
        name: `${MODULE_ID}.Settings.BlockUnattune.Name`,
        hint: `${MODULE_ID}.Settings.BlockUnattune.Hint`,
        type: Boolean,
        default: false,
        scope: 'world',
        config: true,
    })
}
