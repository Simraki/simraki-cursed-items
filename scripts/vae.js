import { CURSE_ICON, CURSED_STAGE, CURSED_STAGE_COLORS, CURSED_STAGE_VALUES, VALID_TYPES } from './config.js'
import { getCursedStage, getIsCursed } from './utils.js'

Hooks.on('visual-active-effects.prepareActiveEffectContext', (effect) => !effect.isConcealed)

Hooks.on('renderVisualActiveEffects', (app) => {
    for (const element of app.element.querySelectorAll('[data-effect-uuid]')) {
        const effect = fromUuidSync(element.dataset.effectUuid)
        if (!effect || !getIsCursed(effect) || !VALID_TYPES.has(effect.parent?.type)) continue

        const stage = getCursedStage(effect.parent)
        // With "Show unrevealed cursed effects" on, players see the effect but must not learn it is a curse
        if (stage === CURSED_STAGE.NONE || (stage === CURSED_STAGE.UNREVEALED && !game.user.isGM)) continue

        const color = CURSED_STAGE_COLORS[stage]
        element.querySelector('.effect-icon')?.insertAdjacentHTML(
            'beforeend',
            `<div class="badge" inert
                style="inset: 5% 5% auto auto; display: flex; --icon-fill: ${color};
                    font-size: calc(var(--visual-active-effects-icon-size) * 0.4);
                    margin: -0.15em; padding: 0.15em;
                    background: radial-gradient(closest-side, rgb(0 0 0 / 0.75) 75%, transparent)">
                <dnd5e-icon src="${CURSE_ICON}"></dnd5e-icon>
            </div>`,
        )

        const icon = element.querySelector('[data-tooltip-html]')
        if (!icon) continue
        const tooltip = document.createElement('template')
        tooltip.innerHTML = icon.dataset.tooltipHtml
        tooltip.content.querySelector('.effect-tags')?.insertAdjacentHTML(
            'beforeend',
            `<div class="effect-tag"
                style="display: flex; align-items: center; gap: 0.35em; background-color: ${color}80">
                <img src="${CURSE_ICON}" alt="" style="flex: none; width: 1.25em; height: 1.25em; border: none">
                <span>${_loc(CURSED_STAGE_VALUES[stage])}</span>
            </div>`,
        )
        icon.dataset.tooltipHtml = tooltip.innerHTML
    }
})
