import { CURSE_ICON, CURSED_STAGE, CURSED_STAGE_VALUES, SETTING } from './config.js'
import { canViewCurse, getCursedStage, getSetting } from './utils.js'

const icon = `<dnd5e-icon src="${CURSE_ICON}"></dnd5e-icon>`

function stageMarkedIcon(stage) {
    const mark = stage === CURSED_STAGE.REVEALED ? 'fa-check' : 'fa-xmark'
    return `
        <span style="display: flex; mask: radial-gradient(circle at 85% 85%, transparent 0.31em, black 0.35em)">${icon}</span>
        <i class="fa-solid ${mark}" inert
            style="position: absolute; left: 85%; top: 85%; transform: translate(-50%, -50%);
                font-size: 0.56em; color: var(--icon-fill)"></i>`
}

function updateBadge(row, item, anchor, position, className = '', style = '') {
    const isShown = getSetting(SETTING.SHOW_INVENTORY_ICON) && canViewCurse(item)
    const stage = isShown ? getCursedStage(item) : CURSED_STAGE.NONE

    const badge = row.querySelector('.simraki-curse-badge')
    if (badge?.dataset.stage === stage) return
    badge?.remove()
    if (stage === CURSED_STAGE.NONE) return

    row.querySelector(anchor)?.insertAdjacentHTML(
        position,
        `<span class="simraki-curse-badge ${className}" data-stage="${stage}" style="${style}"
            data-tooltip data-tooltip-class data-tooltip-direction
            aria-label="${_loc(CURSED_STAGE_VALUES[stage])}">
            <span style="position: relative; display: flex">
                ${game.user.isGM ? stageMarkedIcon(stage) : icon}
            </span>
        </span>`,
    )
}

function markCursedItems(app) {
    for (const row of app.element.querySelectorAll('.items-list .item[data-uuid]')) {
        const item = fromUuidSync(row.dataset.uuid, { strict: false })
        // Compendium contents resolve to index entries without flags
        if (!(item instanceof foundry.documents.Item)) continue

        updateBadge(row, item, '.item-name > .tags', 'beforeend')
    }
}

function markTidyItems(app) {
    const { document } = app
    const items = document.items ?? document.actor?.items ?? (document.pack ? null : game.items)

    for (const row of app.element.querySelectorAll('[data-tidy-sheet-part="item-table-row"]')) {
        const item = items?.get(row.closest('[data-item-id]')?.dataset.itemId)
        updateBadge(
            row,
            item,
            '.item-label',
            'afterend',
            'item-state-indicator',
            '--icon-fill: var(--t5e-color-text-lightest)',
        )
    }
}

function onTidyContentRendered(event) {
    const app = foundry.applications.instances.get(event.currentTarget.id)
    if (app) markTidyItems(app)
}

function onRenderTidySheet(app) {
    if (!app.element.classList.contains('tidy5e-sheet')) return
    markTidyItems(app)
    app.element.addEventListener('tidy5eDynamicContentRendered', onTidyContentRendered)
}

Hooks.on('renderActorSheetV2', markCursedItems)
Hooks.on('renderItemSheet5e', markCursedItems)
Hooks.on('renderActorSheetV2', onRenderTidySheet)
Hooks.on('renderItemSheetV2', onRenderTidySheet)
