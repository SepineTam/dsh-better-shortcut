import type { Context } from '@deepseek-ai/cordis'
import type { ShortcutCommandId } from '@deepseek-ai/dsh-client-shortcuts/client'
import { normalizeBinding, presentBinding } from '@deepseek-ai/dsh-client-shortcuts/protocol'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { NS } from './locale.js'

function directionOf(code: string): -1 | 1 | undefined {
  return code === 'ArrowUp' ? -1 : code === 'ArrowDown' ? 1 : undefined
}

/** Fixed input can fall through to native caret movement and page scrolling. */
export function installAdjacentSwitch(
  ctx: Context,
  resolve: (direction: -1 | 1) => string | undefined,
): void {
  const t = ctx.locale.bind(NS)
  for (const [code, action] of [
    ['ArrowUp', 'previous'],
    ['ArrowDown', 'next'],
  ] as const) {
    const binding = normalizeBinding({ code, modifiers: ['meta'] }, 'macos')
    ctx.effect(
      () =>
        ctx.shortcuts.registerFixed({
          id: `better-shortcut.switch.${action}` as ShortcutCommandId,
          label: () => t(`command.${action}`),
          keys: presentBinding(binding, 'macos').keys,
          bindings: [binding],
          group: 'application',
        }),
      `dsh-better-shortcut: ${action} conversation`,
    )
  }

  ctx.effect(() => {
    // DSH can restore composer focus on navigation. Only the main composer
    // of the session opened by this shortcut may continue the keyboard flow.
    let openedByShortcut: string | undefined
    const clear = () => {
      openedByShortcut = undefined
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Meta' || event.key === 'OS') return
      if (
        directionOf(event.code) !== undefined &&
        event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey &&
        !event.isComposing
      )
        return
      clear()
    }
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('pointerdown', clear, true)
    window.addEventListener('compositionstart', clear, true)
    window.addEventListener('blur', clear)

    const stop = ctx.shortcuts.observeFixedInput((input) => {
      if (input.type !== 'keydown') return
      const { context, gesture } = input
      if (
        context.modal !== null ||
        !gesture.meta ||
        gesture.control ||
        gesture.alt ||
        gesture.shift ||
        gesture.composing ||
        gesture.defaultPrevented ||
        gesture.repeat
      )
        return

      const direction = directionOf(gesture.code)
      if (direction === undefined) return
      if (context.region !== 'page') {
        const main =
          context.region === 'editable'
            ? context.target?.closest('[data-composer-input]')?.closest('[data-conversation-variant="main"]')
            : undefined
        if (
          openedByShortcut === undefined ||
          !main ||
          main.getAttribute('data-conversation-session') !== openedByShortcut
        ) {
          clear()
          return
        }
      }
      const target = resolve(direction)
      if (target === undefined) return

      input.consume()
      openedByShortcut = target
      ctx.uiWorkspace.openSession(target as SessionId)
    })
    return () => {
      stop()
      window.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('pointerdown', clear, true)
      window.removeEventListener('compositionstart', clear, true)
      window.removeEventListener('blur', clear)
    }
  }, 'dsh-better-shortcut: adjacent switch input')
}
