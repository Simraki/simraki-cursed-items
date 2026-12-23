import { CURSED_STAGE, FLAGS, MODULE_ID, SETTING } from './config.js'
import { getCursedStage, getSetting } from './utils.js'

Hooks.on('preUpdateItem', (item, changes) => {
    if (game.user.isGM) return

    // Only GM may change the curse stage and description
    delete changes.flags?.[MODULE_ID]?.[FLAGS.ITEM.CURSED]
    delete changes.flags?.[MODULE_ID]?.[FLAGS.ITEM.DESC]

    if (!item.isOwned || getCursedStage(item) === CURSED_STAGE.NONE) return

    // Sheets submit the whole form and changes are not diffed yet, so compare with the stored values
    const current = item._source.system
    const { equipped, attuned, attunement, container } = changes.system ?? {}

    const isUnequipBlocked = getSetting(SETTING.BLOCK_UNEQUIP) && current.equipped
    const isUnattuneBlocked =
        getSetting(SETTING.REQUIRE_ATTUNEMENT) && getSetting(SETTING.BLOCK_BREAKS_ATTUNE) && current.attuned

    const isStowed = container && container !== current.container
    if ((isUnequipBlocked && equipped === false) || ((isUnequipBlocked || isUnattuneBlocked) && isStowed)) {
        ui.notifications.warn(_loc(`${MODULE_ID}.BlockUnequip`))
        return false
    }

    const removesAttunement = attuned === false || (current.attunement && attunement === '')
    if (isUnattuneBlocked && removesAttunement) {
        ui.notifications.warn(_loc(`${MODULE_ID}.BlockUnattune`))
        return false
    }
})
