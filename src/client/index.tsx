/**
 * dsh-better-shortcut browser entry.
 *
 * Switches by number or by adjacent row in the workspace sidebar. A trailing
 * row occupant shows the effective number keycap and feeds the shared visibility
 * probe; see row-registry.ts.
 */

import type { Context } from '@deepseek-ai/cordis'
import type { SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-api-workspace-controller/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { ShortcutCommand } from '@deepseek-ai/dsh-client-shortcuts/client'
import { normalizeBinding, presentBinding } from '@deepseek-ai/dsh-client-shortcuts/protocol'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-session/client'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { defaults, type Preferences } from '../config.js'
import { installAdjacentSwitch } from './adjacent-switch.js'
import { installExport } from './export.js'
import { installFind } from './find.js'
import { KeycapBadge } from './KeycapBadge.js'
import { defaultBindingFor, desktopDefaults, switchCommandId } from './keycaps.js'
import { LOCALE_DICTIONARIES, NS } from './locale.js'
import { MAX_SWITCH_SLOTS } from './numbering.js'
import { ModifierReveal } from './reveal.js'
import { RowRegistry } from './row-registry.js'
import { SettingsPanel } from './settings/SettingsPanel.js'
import { installTypeToFocus } from './type-to-focus.js'

/** Client plugin name used in diagnostics. */
export const name = 'dsh-better-shortcut'

/** Services that must be available before the browser commands are installed. */
export const inject = [
  'configForms',
  'conversation',
  'layout',
  'locale',
  'shortcuts',
  'slots',
  'sessions',
  'workspaces',
  'uiWorkspace',
]

/** Slot occupant id for the trailing keycap hint. */
const BADGE_ID = 'better-shortcut-keycap'

/**
 * Bind independently switchable features to the current DSH profile.
 *
 * @param ctx - client root context with locale, shortcuts, slots, session/workspace state and navigation.
 */
export function apply(ctx: Context): void {
  ctx.effect(() => {
    const disposers = Object.entries(LOCALE_DICTIONARIES).map(([locale, dict]) =>
      ctx.locale.register(NS, locale, dict),
    )
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'dsh-better-shortcut: locale')
  const form = ctx.configForms.get<Preferences>(name)
  const adjacentSwitchAvailable = ctx.shortcuts.runtime === 'desktop' && ctx.shortcuts.platform === 'macos'
  ctx.effect(
    () =>
      ctx.slots.inject('plugins.bundle.config', () =>
        ctx.slots.register(
          {
            name: 'plugins.bundle.config',
            key: name,
            locale: NS,
            inject: () => ({
              settings: form,
              desktop: ctx.shortcuts.runtime === 'desktop',
              adjacentSwitchAvailable,
            }),
          },
          SettingsPanel,
        ),
      ),
    'dsh-better-shortcut: bundle settings',
  )

  // Each feature has its own Cordis lifetime. Disabling it releases its
  // commands, key hints and listeners without disturbing the other features.
  function feature(install: (scope: Context) => void, enabled: (value: Preferences) => boolean) {
    let dispose: (() => Promise<void>) | undefined
    const sync = () => {
      const { status, value } = form.getSnapshot()
      if (status === 'loading') return
      if (enabled(status === 'ready' && value ? value : defaults)) {
        dispose ??= ctx.plugin(install).dispose
      } else if (dispose) {
        void dispose()
        dispose = undefined
      }
    }
    ctx.effect(() => form.subscribe(sync), `dsh-better-shortcut: ${install.name}`)
    sync()
  }
  const registry = new RowRegistry({ isSwitchable: (id) => isSwitchableSession(ctx, id) })
  const reveal = new ModifierReveal(ctx.shortcuts.platform)
  ctx.effect(() => () => registry.dispose(), 'dsh-better-shortcut: row registry')
  const adjacentEnabled = (p: Preferences) =>
    adjacentSwitchAvailable && (p.shortcuts.adjacentSessionSwitch ?? defaults.shortcuts.adjacentSessionSwitch)
  feature(
    function sidebarRows(scope) {
      installRowTracking(scope, registry, reveal)
    },
    (p) => p.shortcuts.sessionSwitch || adjacentEnabled(p),
  )
  feature(
    function numberSwitch(scope) {
      installNumberSwitch(scope, registry, reveal)
    },
    (p) => p.shortcuts.sessionSwitch,
  )
  feature(function adjacentSwitch(scope) {
    installAdjacentSwitch(scope, (direction) => {
      if (scope.layout.panelInfo.getSnapshot().activePanelId !== null) return undefined
      const current = currentSessionId(scope)
      return current === undefined ? undefined : registry.resolveAdjacent(current, direction)
    })
  }, adjacentEnabled)
  feature(installFind, (p) => p.shortcuts.conversationFind)
  feature(installExport, (p) => p.shortcuts.conversationExport)
  feature(installTypeToFocus, (p) => p.inputBehavior.typeToFocus)
}

function isSwitchableSession(ctx: Context, id: string): boolean {
  const archived = ctx.workspaces.list.getSnapshot().archivedSessionIds as readonly string[]
  if (archived.includes(id)) return false
  const summary = ctx.sessions.list.getSnapshot().byId[id as SessionId]
  return summary !== undefined && !summary.blank && summary.origin !== 'subagent' && summary.origin !== 'side'
}

function currentSessionId(ctx: Context): string | undefined {
  const rows = Object.values(ctx.sessions.list.getSnapshot().byId) as SessionSummary[]
  return rows.find((row) => (row.retainedBy?.mainView ?? 0) > 0)?.id
}

function installRowTracking(ctx: Context, registry: RowRegistry, reveal: ModifierReveal): void {
  // Rank pills and effective keycaps both depend on these snapshots.
  ctx.effect(
    () => ctx.workspaces.list.subscribe(() => registry.invalidate()),
    'dsh-better-shortcut: archive state',
  )
  ctx.effect(
    () => ctx.sessions.list.subscribe(() => registry.invalidate()),
    'dsh-better-shortcut: session state',
  )
  ctx.effect(
    () => ctx.shortcuts.catalog.subscribe(() => registry.invalidate()),
    'dsh-better-shortcut: shortcut catalog',
  )
  ctx.effect(
    () => ctx.shortcuts.config.subscribe(() => registry.invalidate()),
    'dsh-better-shortcut: shortcut config',
  )

  ctx.effect(
    () =>
      ctx.slots.inject('sidebar.session.row.trailing', () =>
        ctx.slots.register(
          {
            name: 'sidebar.session.row.trailing',
            id: BADGE_ID,
            order: 10,
            inject: () => ({ registry, shortcuts: ctx.shortcuts, reveal }),
          },
          KeycapBadge,
        ),
      ),
    'dsh-better-shortcut: row keycap slot',
  )
}

function installNumberSwitch(ctx: Context, registry: RowRegistry, reveal: ModifierReveal): void {
  const t = ctx.locale.bind(NS)
  ctx.effect(() => reveal.attach(window), 'dsh-better-shortcut: hold-to-reveal observer')

  const switchTo = (position: number): boolean => {
    const target = registry.resolve(position)
    if (target === undefined) return false
    // A non-null activePanelId means a global main panel (for example the
    // plugin manager) is covering the conversation. The retained mainView
    // session stays the same in that state, but pressing its number must still
    // reveal the conversation; only skip when the conversation is already the
    // visible main surface.
    if (ctx.layout.panelInfo.getSnapshot().activePanelId === null && currentSessionId(ctx) === target)
      return true
    ctx.uiWorkspace.openSession(target as SessionId)
    return true
  }

  const registerSwitchCommand = (position: number): void => {
    const id = switchCommandId(position)
    const resolve: ShortcutCommand['resolve'] = (context) => {
      // macOS/Windows Desktop dispatch takes priority over modals without consulting
      // `modals`; refuse explicitly so a dialog keeps the keyboard.
      if (context.modal !== null) return { status: 'blocked', reason: t('blocked.modal') }
      const target = registry.resolve(position)
      if (target === undefined) return { status: 'blocked', reason: t('blocked.noTarget', { n: position }) }
      return {
        status: 'handled',
        run: () => {
          switchTo(position)
        },
      }
    }
    ctx.effect(
      () =>
        ctx.shortcuts.register({
          id,
          label: () => t('command.label', { n: position }),
          aliases: [
            `quick switch ${position}`,
            `switch to conversation ${position}`,
            `第 ${position} 个对话`,
          ],
          defaults: desktopDefaults(position),
          regions: ['page', 'editable'],
          modals: [],
          resolve,
        }),
      `dsh-better-shortcut: ${id}`,
    )
  }

  const registerFixedSwitchCommand = (position: number): void => {
    const id = switchCommandId(position)
    const binding = normalizeBinding(defaultBindingFor(position), ctx.shortcuts.platform)
    ctx.effect(
      () =>
        ctx.shortcuts.registerFixed({
          id,
          label: () => t('command.label', { n: position }),
          keys: presentBinding(binding, ctx.shortcuts.platform).keys,
          bindings: [binding],
          group: 'application',
        }),
      `dsh-better-shortcut: ${id}`,
    )
  }

  // Electron drops the following modifier keyup after a native shortcut chord
  // on macOS/Windows Desktop, which would leave the hold-to-reveal hints stuck.
  // Fixed shortcuts bypass native chord interception, so their DOM keyup still
  // arrives and hints can hide exactly when the user releases the modifier.
  const useFixedSwitch =
    ctx.shortcuts.runtime === 'desktop' &&
    (ctx.shortcuts.platform === 'macos' || ctx.shortcuts.platform === 'windows')

  if (useFixedSwitch) {
    for (let position = 1; position <= MAX_SWITCH_SLOTS; position += 1) registerFixedSwitchCommand(position)
    ctx.effect(
      () =>
        ctx.shortcuts.observeFixedInput((input) => {
          if (input.type !== 'keydown') return
          const { gesture, context } = input
          if (gesture.composing || gesture.defaultPrevented || gesture.repeat) return
          if (gesture.alt || gesture.shift) return
          const primary = ctx.shortcuts.platform === 'macos' ? gesture.meta : gesture.control
          const secondary = ctx.shortcuts.platform === 'macos' ? gesture.control : gesture.meta
          if (!primary || secondary) return
          // `registerFixed` only accepts top-row `DigitN` bindings, but DSH's DOM
          // input layer reports the numeric keypad as `Numpad1`–`Numpad9`. Treat
          // both physical digit keys as the same slot so Command/Ctrl+numpad works.
          const match = /^(?:Digit|Numpad)([1-9])$/u.exec(gesture.code)
          if (match === null) return
          const position = Number(match[1])
          if (position < 1 || position > MAX_SWITCH_SLOTS) return
          input.consume()
          if (context.modal !== null) return
          switchTo(position)
        }),
      'dsh-better-shortcut: fixed switch input',
    )
  } else {
    for (let position = 1; position <= MAX_SWITCH_SLOTS; position += 1) registerSwitchCommand(position)
  }
}
