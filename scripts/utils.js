import { CURSED_STAGE, FLAGS, MODULE_ID, SETTING, VALID_TYPES } from './config.js'

export function getCursedStage(item) {
    return item?.getFlag(MODULE_ID, FLAGS.ITEM.CURSED) ?? CURSED_STAGE.NONE
}

export function getIsCursed(effect) {
    return effect.getFlag(MODULE_ID, FLAGS.EFFECT.CURSED) ?? false
}

export function getSetting(key) {
    return game.settings.get(MODULE_ID, key)
}

export function canViewCurse(item) {
    if (!VALID_TYPES.has(item?.type)) return false

    const { attunement, identified, properties } = item.system
    const stage = getCursedStage(item)
    if (!game.user.isGM) return identified !== false && stage === CURSED_STAGE.REVEALED

    if (stage !== CURSED_STAGE.NONE) return true
    if (!properties?.has('mgc')) return false
    return !getSetting(SETTING.REQUIRE_ATTUNEMENT) || ['required', 'optional'].includes(attunement)
}

export function createStageField() {
    return new foundry.data.fields.StringField(
        { required: true, initial: CURSED_STAGE.NONE, label: `${MODULE_ID}.Cursed` },
        { name: `flags.${MODULE_ID}.${FLAGS.ITEM.CURSED}` },
    )
}

const missingBlocks = new Set()

export function warnMissingBlock(name) {
    if (missingBlocks.has(name)) return
    missingBlocks.add(name)
    console.warn(`[${MODULE_ID}] "${name}" not found on the sheet, curse data is not shown there`)
}
