import type { Context } from '@deepseek-ai/cordis'
import type { SessionSummary } from '@deepseek-ai/dsh-api-session-controller/client'
import type { ShortcutCommandId } from '@deepseek-ai/dsh-client-shortcuts/client'
import { normalizeBinding, presentBinding } from '@deepseek-ai/dsh-client-shortcuts/protocol'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { NS } from './locale.js'

/** Use DSH's ZIP route without starting its dialog-owning download controller. */
async function downloadSession(id: SessionId, signal: AbortSignal): Promise<void> {
  const query = new URLSearchParams({ sessionId: id, includeDescendants: 'true' })
  const route = `api/session.export?${query}`
  const response = await fetch(route, { method: 'HEAD', signal })
  if (!response.ok) throw new Error(`Session export preflight failed: HTTP ${response.status}`)
  signal.throwIfAborted()

  const link = document.createElement('a')
  link.href = route
  link.download = `dsh-session-${id.replace(/[^A-Za-z0-9_-]/gu, '_')}.zip`
  link.click()
}

/** Bind the host's existing ZIP download action; leave browser Save Page alone. */
export function installExport(ctx: Context): void {
  if (ctx.shortcuts.runtime !== 'desktop') return
  const t = ctx.locale.bind(NS)
  const platform = ctx.shortcuts.platform
  const binding = normalizeBinding({ code: 'KeyS', modifiers: ['primary'] }, platform)

  // Fixed input can pass through to other surfaces; native desktop dispatch
  // would intercept the key even when the command has no conversation target.
  ctx.inject(['sessionLogDownload'], (scope) => {
    const lifetime = new AbortController()
    const pending = new Set<SessionId>()
    scope.effect(() => () => lifetime.abort(), 'dsh-better-shortcut: cancel export preparation')
    scope.effect(
      () =>
        ctx.shortcuts.registerFixed({
          id: 'better-shortcut.export' as ShortcutCommandId,
          label: () => t('export.label'),
          bindings: [binding],
          keys: presentBinding(binding, platform).keys,
          group: 'application',
        }),
      'dsh-better-shortcut: native conversation export',
    )
    scope.effect(
      () =>
        ctx.shortcuts.observeFixedInput((input) => {
          if (input.type !== 'keydown') return
          const { context, gesture } = input
          const primary =
            platform === 'macos' ? gesture.meta && !gesture.control : gesture.control && !gesture.meta
          if (
            gesture.code !== 'KeyS' ||
            !primary ||
            gesture.alt ||
            gesture.shift ||
            gesture.composing ||
            gesture.defaultPrevented ||
            context.modal !== null ||
            context.region === 'terminal' ||
            ctx.layout.panelInfo.getSnapshot().activePanelId !== null
          )
            return

          const sessions = Object.values(ctx.sessions.list.getSnapshot().byId) as SessionSummary[]
          const main = sessions.filter((session) => (session.retainedBy?.mainView ?? 0) > 0)
          const session = main[0]
          if (main.length !== 1 || session === undefined || session.blank) return

          input.consume()
          if (gesture.repeat || pending.has(session.id)) return
          pending.add(session.id)
          void downloadSession(session.id, lifetime.signal)
            .catch(() => {
              if (!lifetime.signal.aborted) window.alert(t('export.error'))
            })
            .finally(() => pending.delete(session.id))
        }),
      'dsh-better-shortcut: native conversation export input',
    )
  })
}
