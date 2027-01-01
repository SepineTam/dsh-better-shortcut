import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-settings'
import Schema from '@deepseek-ai/schemastery'
import { defaults } from './config.js'

export const name = 'dsh-better-shortcut'

// Volatile fields are editable through DSH's profile settings without a restart.
export const Config = Schema.object({
  shortcuts: Schema.object({
    sessionSwitch: Schema.boolean().default(defaults.shortcuts.sessionSwitch).volatile(),
    adjacentSessionSwitch: Schema.boolean().default(defaults.shortcuts.adjacentSessionSwitch).volatile(),
    conversationFind: Schema.boolean().default(defaults.shortcuts.conversationFind).volatile(),
    conversationExport: Schema.boolean().default(defaults.shortcuts.conversationExport).volatile(),
  }),
  inputBehavior: Schema.object({
    typeToFocus: Schema.boolean().default(defaults.inputBehavior.typeToFocus).volatile(),
  }),
})

export function apply(ctx: Context): void {
  // The bundle detail page owns the controls. Avoid a duplicate generic form.
  ctx.inject(['settings'], (scope) => {
    scope.effect(() => scope.settings.configure({ auto: false }, ctx.fiber))
  })
}
