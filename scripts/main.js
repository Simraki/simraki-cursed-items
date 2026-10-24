import { CURSED_STAGE, CURSED_STAGE_VALUES, FLAGS, MODULE_ID, SETTING, TEMPLATES, VALID_TYPES } from './config.js'
import { registerSettings } from './settings.js'
import { getCursedStage, getIsCursed, getSetting } from './utils.js'
import { updateItemBlockActions } from './blockHooks.js'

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
    updateItemBlockActions()
    if (game.modules.get('lib-wrapper')?.active) {
        libWrapper.register(
            MODULE_ID,
            'CONFIG.ActiveEffect.documentClass.prototype.isConcealed',
            isConcealedWrapper,
            'WRAPPER',
        )
    } else {
        // eslint-disable-next-line no-console
        console.warn(`[${MODULE_ID}] lib-wrapper not active, isConcealed wrapper disabled`)
    }
    if (game.modules.get('tidy5e-sheet')?.active) {
        registerTidy5eHooks()
    }
})

// -----------------------
//      HIDE EFFECTS
// -----------------------

function isConcealedWrapper(wrapped, ...args) {
    if (wrapped(...args)) return true

    if (!getIsCursed(this)) return false
    if (game.user.isGM || getSetting(SETTING.SHOW_UNREVEALED_EFFECTS)) return false

    const parent = this.parent
    if (!parent || !VALID_TYPES.has(parent.type)) return false

    return getCursedStage(parent) === CURSED_STAGE.UNREVEALED
}

// -----------------------
//          UTILS
// -----------------------

function canViewCurse(item) {
    const system = item.system
    if (!system.properties?.has('mgc')) return false

    const requireAttune = getSetting(SETTING.REQUIRE_ATTUNEMENT)
    const hasAttunement = ['required', 'optional'].includes(system.attunement)
    if (requireAttune && !hasAttunement) return false

    if (game.user.isGM) return true
    if (item.system.identified === false) return false
    return getCursedStage(item) === CURSED_STAGE.REVEALED
}

// -----------------------
//      ITEM DETAILS
// -----------------------

Hooks.on('renderItemSheet5e', async (app, html, data) => {
    const item = app.item
    if (!item || !VALID_TYPES.has(item.type)) return
    if (!canViewCurse(item)) return

    const detailsBlock = app.element?.querySelector('.tab[data-tab="details"] > fieldset:nth-child(1)')
    const magicalBlock = detailsBlock?.querySelector('div.form-group:has(select[name="system.attunement"])')
    const descBlock = app.element?.querySelector('.tab[data-tab="description"] > .item-descriptions')

    if (!detailsBlock || !magicalBlock || !descBlock) return

    await Promise.all([insertCurseDetails(app, item, detailsBlock, magicalBlock), insertCurseDesc(item, descBlock)])

    app.setPosition({ height: 'auto' })
})

async function insertCurseDetails(app, item, detailsBlock, magicalBlock) {
    const hasCurseDetails = detailsBlock.querySelector('.cursed-details-section')
    if (hasCurseDetails) return

    const stageField = new foundry.data.fields.StringField(
        { gmOnly: true, required: true, initial: CURSED_STAGE.NONE },
        { name: `flags.${MODULE_ID}.${FLAGS.ITEM.CURSED}` },
    )

    const itemDetailsHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.ITEM_DETAIL, {
        source: item,
        stageField,
        stages: CURSED_STAGE_VALUES,
        disabled: !app.isEditMode,
    })

    magicalBlock.insertAdjacentHTML('afterend', itemDetailsHTML)
}

async function insertCurseDesc(item, descBlock) {
    const hasCurseDesc = descBlock.querySelector(`.description[data-target="flags.${MODULE_ID}.${FLAGS.ITEM.DESC}"]`)
    if (hasCurseDesc || getCursedStage(item) === CURSED_STAGE.NONE) return

    const enriched = await foundry.applications.ux.TextEditor.implementation.enrichHTML(
        item.getFlag(MODULE_ID, FLAGS.ITEM.DESC) ?? '',
        { secrets: item.isOwner, relativeTo: item, rollData: item.getRollData() },
    )
    const itemDescHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.ITEM_DESC, {
        enriched,
    })
    descBlock.insertAdjacentHTML('beforeend', itemDescHTML)
}

// -----------------------
//     ACTIVE EFFECTS
// -----------------------

Hooks.on('renderActiveEffectConfig', async (app, html, data) => {
    if (!game.user.isGM) return

    const tab = app.element?.querySelector('.tab[data-tab="details"]')
    if (!tab || tab.querySelector('.curse-details-section')) return

    const isCursed = getIsCursed(app.document)
    const effectDetailsHTML = await foundry.applications.handlebars.renderTemplate(TEMPLATES.EFFECT_DETAIL, {
        isCursed,
    })
    tab.insertAdjacentHTML('beforeend', effectDetailsHTML)
    app.setPosition({ height: 'auto' })
})

// -----------------------
//  VISUAL ACTIVE EFFECTS
// -----------------------

Hooks.on('visual-active-effects.prepareActiveEffectContext', (effect, context) => {
    if (game.user.isGM || getSetting(SETTING.SHOW_UNREVEALED_EFFECTS)) return true

    const parent = effect.parent
    if (!parent || !VALID_TYPES.has(parent.type)) return true

    const stage = getCursedStage(parent)
    const isCursedItemEffect = getIsCursed(effect)

    return stage !== CURSED_STAGE.UNREVEALED || !isCursedItemEffect
})

// -----------------------
//      TIDY 5E SUPPORT
// -----------------------

export function registerTidy5eHooks() {
    Hooks.once('tidy5e-sheet.ready', (api) => {
        if (typeof api?.models?.HandlebarsContent !== 'function' || typeof api?.registerItemContent !== 'function') {
            console.warn(`[${MODULE_ID}] Tidy5e API doesn't match expected format`)
            return
        }

        const stageField = new foundry.data.fields.StringField(
            { gmOnly: true, required: true, initial: CURSED_STAGE.NONE },
            { name: `flags.${MODULE_ID}.${FLAGS.ITEM.CURSED}` },
        )

        const content = new api.models.HandlebarsContent({
            path: TEMPLATES.ITEM_DETAIL,
            injectParams: {
                selector: 'div.form-group.split-group:has(select[data-name="system.attunement"])',
                position: 'afterend',
            },
            enabled: (context) => {
                const item = context.item
                if (!item || !VALID_TYPES.has(item.type)) return false
                if (!canViewCurse(item)) return false

                return true
            },
            getData: (context) => {
                const item = context.item

                if (item && getCursedStage(item) !== CURSED_STAGE.NONE) {
                    const flagPath = `flags.${MODULE_ID}.${FLAGS.ITEM.DESC}`
                    const rawContent = item.getFlag(MODULE_ID, FLAGS.ITEM.DESC) ?? ''

                    context.itemDescriptions.push({
                        enriched: rawContent,
                        content: rawContent,
                        field: flagPath,
                        label: _loc(`${MODULE_ID}.CursedItemDescTitle`),
                    })
                }

                return {
                    ...context,
                    source: context.item,
                    stageField,
                    stages: CURSED_STAGE_VALUES,
                    disabled: !context.editable,
                }
            },
        })

        api.registerItemContent(content)
    })
}
