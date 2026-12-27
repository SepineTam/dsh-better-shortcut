/** Fixture exercises the real plugin registration and DOM rendering against the public DSH API shape. */
import type { Context } from '@deepseek-ai/cordis'
import { createRoot } from 'react-dom/client'
import { installFind } from '../src/client/find'
import { findRanges } from '../src/client/find-ranges'
import { LOCALE_DICTIONARIES } from '../src/client/locale'
import { installTypeToFocus } from '../src/client/type-to-focus'

const fixedListeners = new Set<(input: unknown) => void>()
let component: React.ComponentType<any>
let injected: any
let older = true
let loading = false
let seq = 10
let activePanelId: string | null = null
let sessionId = 'a'
const panelListeners = new Set<() => void>()
const disposers: (() => void)[] = []
const host = {
  effect(fn: () => () => void) {
    const off = fn()
    if (off) disposers.push(off)
  },
  layout: {
    panelInfo: {
      getSnapshot: () => ({ activePanelId }),
      subscribe: (fn: () => void) => {
        panelListeners.add(fn)
        return () => panelListeners.delete(fn)
      },
    },
  },
  locale: { bind: () => (key: keyof typeof LOCALE_DICTIONARIES.en) => LOCALE_DICTIONARIES.en[key] },
  slots: {
    inject: (_name: string, fn: () => unknown) => fn(),
    register: (spec: any, view: React.ComponentType<any>) => {
      if (spec.name !== 'conversation.session.header.utilities') throw new Error('Unexpected slot')
      component = view
      injected = spec.inject()
      return () => {}
    },
  },
  conversation: {
    input: {
      for: (scope: string) => ({
        state: { getSnapshot: () => ({ phase: 'plain' }) },
        focus: () => {
          if (sessionId !== scope) throw new Error('Wrong session')
          document.querySelector<HTMLElement>('[data-composer-input]')?.focus()
        },
      }),
    },
  },
  sessions: {
    binding: (id: string) =>
      id === 'a'
        ? {
            ctx: id,
            eventSource: { getSnapshot: () => ({ entries: [{ seq }] }) },
            session: {
              getSnapshot: () => ({ hasMore: older, historyLoadStatus: loading ? 'loading' : 'idle' }),
              async loadOlder() {
                loading = true
                await new Promise((resolve) => setTimeout(resolve, 100))
                document
                  .querySelector('[data-chat-flow]')
                  ?.insertAdjacentHTML(
                    'afterbegin',
                    '<div data-chat-flow-kind="input-message"><p>平行<strong>趋势</strong> older</p></div>',
                  )
                older = false
                loading = false
                seq = 1
              },
              consumeOlder: () => false,
            },
          }
        : {
            session: { getSnapshot: () => ({ hasMore: false, historyLoadStatus: 'idle' }) },
            ctx: id,
            eventSource: { getSnapshot: () => ({ entries: [] }) },
          },
  },
  shortcuts: {
    runtime: 'web',
    platform: 'linux',
    registerFixed: () => () => {},
    observeFixedInput: (fn: (input: unknown) => void) => {
      fixedListeners.add(fn)
      return () => fixedListeners.delete(fn)
    },
  },
}
const context = host as unknown as Context
installFind(context)
installTypeToFocus(context)
const root = createRoot(document.getElementById('header')!)
function render(id: string) {
  sessionId = id
  document.querySelector<HTMLElement>('[data-conversation-content]')!.dataset.conversationSession = id
  document.querySelector('[data-chat-flow]')!.innerHTML =
    id === 'a'
      ? '<div data-chat-flow-kind="input-message"><p>平行趋势 newer</p></div><div data-chat-flow-kind="assistant-step"><p>平行趋势 <b>test</b> [x]</p><button>平行趋势</button><div hidden>平行趋势</div><p>first<br>second</p></div><div data-chat-flow-kind="turn-tail">平行趋势</div>'
      : '<div data-chat-flow-kind="input-message">Different chat</div>'
  const Component = component
  root.render(<Component key={id} sessionId={id} {...injected} />)
}
render(sessionId)
document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented) return
  for (const handler of [...fixedListeners])
    handler({
      type: 'keydown',
      context: { modal: null },
      gesture: {
        code: event.code,
        control: event.ctrlKey,
        meta: event.metaKey,
        shift: event.shiftKey,
        alt: event.altKey,
        repeat: event.repeat,
        composing: event.isComposing,
        defaultPrevented: event.defaultPrevented,
      },
      consume() {
        event.preventDefault()
      },
    })
})
Object.assign(window, {
  testSwitch: () => render('b'),
  testPanel: () => {
    activePanelId = 'plugins'
    for (const listener of panelListeners) listener()
  },
  testAppend: () =>
    document
      .querySelector('[data-chat-flow]')!
      .insertAdjacentHTML('beforeend', '<div data-chat-flow-kind="assistant-step">平行趋势 streaming</div>'),
  testRanges: () => {
    const flow = document.querySelector<HTMLElement>('[data-chat-flow]')!
    return [findRanges(flow, '[x]').length, findRanges(flow, 'firstsecond').length]
  },
})
