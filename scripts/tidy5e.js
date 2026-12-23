import { CURSED_STAGE, CURSED_STAGE_VALUES, FLAGS, MODULE_ID, TEMPLATES, VALID_TYPES } from './config.js'
import { canViewCurse, createStageField, getCursedStage } from './utils.js'

const ATTUNEMENT = 'select[data-name="system.attunement"]'
const PROPERTIES = [...VALID_TYPES].map((type) => `.${type}-properties`).join(', ')
const STAGE_ANCHOR = `fieldset > .form-group:has(${ATTUNEMENT}), fieldset:not(:has(${ATTUNEMENT})) > :is(${PROPERTIES})`

Hooks.once('tidy5e-sheet.ready', (api) => {
    if (
        typeof api?.models?.HandlebarsContent !== 'function' ||
        typeof api?.registerItemContent !== 'function' ||
        typeof api?.config?.item?.registerDescription !== 'function'
    ) {
        console.warn(`[${MODULE_ID}] Tidy5e API doesn't match expected format`)
        return
    }

    const content = new api.models.HandlebarsContent({
        path: TEMPLATES.ITEM_DETAIL,
        injectParams: {
            selector: STAGE_ANCHOR,
            position: 'afterend',
        },
        enabled: (context) => canViewCurse(context.item),
        getData: (context) => ({
            stage: getCursedStage(context.item),
            stageField: createStageField(),
            stages: CURSED_STAGE_VALUES,
            disabled: !context.editable || !game.user.isGM,
        }),
    })

    api.registerItemContent(content)

    api.config.item.registerDescription({
        id: `${MODULE_ID}-${FLAGS.ITEM.DESC}`,
        itemTypes: [...VALID_TYPES],
        field: `flags.${MODULE_ID}.${FLAGS.ITEM.DESC}`,
        label: _loc(`${MODULE_ID}.CursedItemDescTitle`),
        visible: (item) => canViewCurse(item) && getCursedStage(item) !== CURSED_STAGE.NONE,
        editable: () => game.user.isGM,
    })
})
