import { CURSED_STAGE, CURSED_STAGE_VALUES, FLAGS, MODULE_ID, SETTING, TEMPLATES, VALID_TYPES } from './config.js'
import { registerSettings } from './settings.js'
import { canViewCurse, createStageField, getCursedStage, getIsCursed, getSetting, warnMissingBlock } from './utils.js'
import './blockHooks.js'
import './inventory.js'
import './tidy5e.js'
import './vae.js'

// -----------------------
//      START HOOKS
// -----------------------

Hooks.once('init', async () => {
    registerSettings()

    await foundry.applications.handlebars.loadTemplates(Object.values(TEMPLATES))

    // eslint-disable-next-line no-console
    console.log(`[${MODULE_ID}] initialized`)
})

Hooks.once('ready', () => {
    if (game.modules.get('lib-wrapper')?.active) {
        libWrapper.register(
            MODULE_ID,
            'CONFIG.ActiveEffect.documentClass.prototype.isConcealed',
            isConcealedWrapper,
            'WRAPPER',
        )
    } else {
        console.warn(`[${MODULE_ID}] lib-wrapper not active, isConcealed wrapper disabled`)
    }
})

// -----------------------
//      HIDE EFFECTS
// -----------------------

function isConcealedWrapper(wrapped, ...args) {
    if (wrapped(...args)) return true

    if (game.user.isGM || !getIsCursed(this)) return false
    if (getSetting(SETTING.SHOW_UNREVEALED_EFFECTS)) return false

    const parent = this.parent
    if (!parent || !VALID_TYPES.has(parent.type)) return false

    return getCursedStage(parent) === CURSED_STAGE.UNREVEALED
}

// -----------------------
//      ITEM DETAILS
// -----------------------

Hooks.on('renderItemSheet5e', async (app) => {
    const item = app.item
    if (!canViewCurse(item)) return

    const detailsBlock = app.element?.querySelector('.tab[data-tab="details"] > fieldset:nth-child(1)')
    const descBlock = app.element?.querySelector('.tab[data-tab="description"] > .item-descriptions')

    if (!detailsBlock) warnMissingBlock('item details')
    if (!descBlock && !app.editingDescriptionTarget) warnMissingBlock('item descriptions')

    await Promise.all([
        detailsBlock && insertCurseDetails(app, item, detailsBlock),
        descBlock && insertCurseDesc(app, item, descBlock),
    ])
})

async function insertCurseDetails(app, item, detailsBlock) {
    const itemDetailsHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.ITEM_DETAIL, {
        stage: getCursedStage(item),
        stageField: createStageField(),
        stages: CURSED_STAGE_VALUES,
        disabled: !app.isEditMode || !game.user.isGM,
    })

    if (detailsBlock.querySelector('.cursed-details-section')) return

    const magicalBlock = detailsBlock.querySelector('div.form-group:has(select[name="system.attunement"])')
    if (magicalBlock) {
        magicalBlock.insertAdjacentHTML('afterend', itemDetailsHTML)
    } else {
        detailsBlock.insertAdjacentHTML('beforeend', itemDetailsHTML)
    }
}

async function insertCurseDesc(app, item, descBlock) {
    if (getCursedStage(item) === CURSED_STAGE.NONE) return

    const target = `flags.${MODULE_ID}.${FLAGS.ITEM.DESC}`
    const enriched = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
        item.getFlag(MODULE_ID, FLAGS.ITEM.DESC) ?? '',
        { secrets: item.isOwner, relativeTo: item, rollData: item.getRollData() },
    )
    const itemDescHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.ITEM_DESC, {
        enriched,
        target,
        label: _loc(`${MODULE_ID}.CursedItemDescTitle`),
        expanded: app.expandedSections.get(target),
        locked: !app.isEditable || !game.user.isGM,
    })
    if (descBlock.querySelector(`.description[data-target="${target}"]`)) return
    descBlock.insertAdjacentHTML('beforeend', itemDescHTML)
}

// -----------------------
//     ACTIVE EFFECTS
// -----------------------

Hooks.on('renderActiveEffectConfig', async (app) => {
    const item = app.document.parent
    if (!game.user.isGM || !canViewCurse(item)) return

    const tab = app.element?.querySelector('.tab[data-tab="details"]')
    if (!tab) warnMissingBlock('effect details')
    if (!tab) return

    const cursedField = new foundry.data.fields.BooleanField(
        { label: `${MODULE_ID}.CursedItemEffectTitle`, hint: `${MODULE_ID}.CursedItemEffectDesc` },
        { name: `flags.${MODULE_ID}.${FLAGS.EFFECT.CURSED}` },
    )
    const effectDetailsHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.EFFECT_DETAIL, {
        title: `${MODULE_ID}.CursedItemTitle`,
        cursedField,
        isCursed: getIsCursed(app.document),
    })
    if (tab.querySelector('.curse-details-section')) return
    tab.insertAdjacentHTML('beforeend', effectDetailsHTML)
})
