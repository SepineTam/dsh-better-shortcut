import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-api-session-controller/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'

const CONTROL = [
  'input',
  'textarea',
  'select',
  'button',
  'a[href]',
  'summary',
  'label',
  'audio',
  'video',
  '[contenteditable]',
  '[role="textbox"]',
  '[role="button"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="slider"]',
  '[role="tree"]',
  '[role="grid"]',
  '[data-chat-aside]',
  '[data-sidebar-right-panel]',
  '[data-composer-seat]',
  '[data-composer-overlay]',
  '.xterm',
  '[inert]',
].join(',')
const OVERLAY =
  'dialog[open], [aria-modal="true"], [role="dialog"], [role="alertdialog"], [data-menu-popup], [role="menu"], :popover-open'

function chatAt(target: EventTarget | null) {
  if (!(target instanceof Element) || target.closest(CONTROL)) return
  const body = target.closest<HTMLElement>('[data-conversation-content]')
  if (body?.dataset.conversationVariant !== 'main') return
  const id = body.dataset.conversationSession as SessionId | undefined
  if (id) return { body, id }
}

function startsText(event: KeyboardEvent): boolean {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.repeat ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.getModifierState('AltGraph')
  )
    return false
  // Some IMEs report Process on the initial keystroke, before compositionstart.
  if (event.key === 'Process' || event.key === 'Unidentified') {
    return event.keyCode === 229 && /^(Key[A-Z]|Digit[0-9])$/u.test(event.code)
  }
  return [...event.key].length === 1 && !/\p{Cc}/u.test(event.key)
}

/** Clicking non-focusable transcript text leaves the keyboard target on body. */
export function installTypeToFocus(ctx: Context): void {
  ctx.effect(() => {
    const controller = new AbortController()
    const { signal } = controller
    // DSH restores the editor's own selection even after the document selection
    // has collapsed on the transcript. Never replace that selected draft text.
    const selectedDrafts = new WeakSet<Element>()
    document.addEventListener(
      'focusout',
      (event) => {
        const editor = event.target
        if (!(editor instanceof Element) || !editor.matches('[data-composer-input]')) return
        const selection = window.getSelection()
        if (selection && !selection.isCollapsed && editor.contains(selection.anchorNode)) {
          selectedDrafts.add(editor)
        } else {
          selectedDrafts.delete(editor)
        }
      },
      { capture: true, signal },
    )
    let last: ReturnType<typeof chatAt>
    const clear = () => {
      last = undefined
    }
    const remember = (event: Event) => {
      last = chatAt(event.composedPath()[0] ?? null)
    }
    document.addEventListener('pointerdown', remember, { capture: true, signal })
    document.addEventListener('focusin', remember, { capture: true, signal })
    window.addEventListener('blur', clear, { signal })
    const unsubscribe = ctx.layout.panelInfo.subscribe(() => {
      if (ctx.layout.panelInfo.getSnapshot().activePanelId !== null) clear()
    })

    // Let local controls and DSH shortcuts arbitrate first. Move focus synchronously
    // before native text input. Never replay a character or rewrite the draft.
    window.addEventListener(
      'keydown',
      (event) => {
        if (!startsText(event)) return
        const target = event.composedPath()[0]
        const chat =
          target === document.body || target === document.documentElement ? last : chatAt(target ?? null)
        if (!chat || ctx.layout.panelInfo.getSnapshot().activePanelId !== null) return
        const { body, id } = chat
        if (
          !body.isConnected ||
          body.dataset.conversationSession !== id ||
          !window.getSelection()?.isCollapsed
        )
          return
        // Other views (e.g. Trace) share the session and the composer.
        if (body.dataset.contentPhase !== 'hero' && !body.querySelector('[data-chat-flow]')) return
        if (document.querySelector(OVERLAY)) return
        const editor = body.querySelector<HTMLElement>('[data-composer-seat] [data-composer-input]')
        if (
          !editor?.isContentEditable ||
          selectedDrafts.has(editor) ||
          !editor.checkVisibility() ||
          editor.closest('[inert], [aria-disabled="true"]')
        )
          return
        const binding = ctx.sessions.binding(id)
        if (!binding) return
        const input = ctx.conversation.input.for(binding.ctx)
        if (input.state.getSnapshot().phase !== 'plain') return
        input.focus()
      },
      { signal },
    )

    return () => {
      controller.abort()
      unsubscribe()
    }
  }, 'dsh-better-shortcut: type in main chat')
}
