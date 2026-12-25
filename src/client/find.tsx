import type { Context } from '@deepseek-ai/cordis'
import type { ShortcutCommandId } from '@deepseek-ai/dsh-client-shortcuts/client'
import { normalizeBinding, presentBinding } from '@deepseek-ai/dsh-client-shortcuts/protocol'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { SessionId } from '@deepseek-ai/dsh-session/types'
import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { clearHighlights, findTranscriptRanges, paintHighlights, revealRange } from './find-ranges.js'
import { NS } from './locale.js'

const COMMAND = 'better-shortcut.find' as ShortcutCommandId
const BINDING = { code: 'KeyF', modifiers: ['primary'] as const }
type Labels = (
  key:
    | 'find.label'
    | 'find.previous'
    | 'find.next'
    | 'find.close'
    | 'find.other'
    | 'find.current'
    | 'find.loading'
    | 'find.partial',
) => string

/** The header slot is session-scoped; only the main visible chat is eligible. */
function chatSurface(sessionId: SessionId): { scroller: HTMLElement; flow: HTMLElement } | undefined {
  for (const body of document.querySelectorAll<HTMLElement>(
    '[data-conversation-content][data-conversation-variant="main"]',
  )) {
    if (body.dataset.conversationSession !== sessionId || body.getClientRects().length === 0) continue
    const scroller = body.querySelector<HTMLElement>('[data-conversation-scroll]')
    const flow = scroller?.querySelector<HTMLElement>('[data-chat-flow]')
    if (scroller && flow && flow.getClientRects().length > 0) return { scroller, flow }
  }
  return undefined
}

interface FindController {
  open(): boolean
}
interface FindProps {
  sessionId: SessionId
  ctx: Context
  controllers: Map<SessionId, FindController>
  t: Labels
}

/** Native host lifecycle and history paging; browser Range highlights preserve the host's renderer. */
function FindBar({ sessionId, ctx, controllers, t }: FindProps) {
  const [opened, setOpened] = useState(false)
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [count, setCount] = useState(0)
  const [index, setIndex] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [partial, setPartial] = useState(false)
  const [position, setPosition] = useState<CSSProperties>({ visibility: 'hidden' })
  const input = useRef<HTMLInputElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const ranges = useRef<Range[]>([])
  const selected = useRef(-1)
  const composing = useRef(false)
  const surface = useRef<ReturnType<typeof chatSurface>>(undefined)
  const wantedFocus = useRef(false)

  useEffect(() => {
    const controller: FindController = {
      open() {
        if (ctx.layout.panelInfo.getSnapshot().activePanelId !== null) return false
        const target = chatSurface(sessionId)
        if (target === undefined) return false
        surface.current = target
        wantedFocus.current = true
        if (input.current) {
          input.current.focus()
          input.current.select()
        } else {
          previousFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null
          setOpened(true)
        }
        return true
      },
    }
    controllers.set(sessionId, controller)
    return () => {
      if (controllers.get(sessionId) === controller) controllers.delete(sessionId)
    }
  }, [ctx, controllers, sessionId])

  function close(restore = true): void {
    setOpened(false)
    setDraft('')
    setQuery('')
    clearHighlights()
    ranges.current = []
    selected.current = -1
    setCount(0)
    setIndex(-1)
    if (restore && previousFocus.current?.isConnected) previousFocus.current.focus({ preventScroll: true })
  }

  function move(delta: number): void {
    if (loading || ranges.current.length === 0) return
    const n = ranges.current.length
    const next = (selected.current + delta + n) % n
    selected.current = next
    setIndex(next)
    paintHighlights(ranges.current, next)
    const match = ranges.current[next]
    if (match && surface.current)
      revealRange(surface.current.scroller, match, panel.current?.offsetHeight ?? 0)
  }

  useEffect(() => {
    if (!opened) return
    const target = surface.current
    if (!target) return
    const update = (): void => {
      if (
        chatSurface(sessionId)?.flow !== target.flow ||
        ctx.layout.panelInfo.getSnapshot().activePanelId !== null
      ) {
        close(false)
        return
      }
      const rect = target.scroller.getBoundingClientRect()
      const top = rect.top + 8
      const right = window.innerWidth - rect.right + 14
      const width = Math.max(0, Math.min(440, rect.width - 28))
      setPosition((previous) =>
        previous.top === top && previous.right === right && previous.width === width
          ? previous
          : { top, right, width },
      )
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(target.scroller)
    const observer2 = new MutationObserver(update)
    observer2.observe(target.scroller, { childList: true, subtree: true })
    const unsubscribe = ctx.layout.panelInfo.subscribe(update)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      observer2.disconnect()
      unsubscribe()
      window.removeEventListener('resize', update)
    }
  }, [opened, sessionId, ctx])

  useEffect(() => {
    if (opened && position.visibility !== 'hidden' && wantedFocus.current) {
      wantedFocus.current = false
      input.current?.focus()
      input.current?.select()
    }
  }, [opened, position.visibility])

  useEffect(() => {
    clearHighlights()
    if (!opened || query.trim() === '') {
      setCount(0)
      setIndex(-1)
      setLoading(false)
      setPartial(false)
      ranges.current = []
      selected.current = -1
      return
    }
    const target = surface.current
    if (!target) return
    let cancelled = false
    let frame = 0
    let timer = 0
    let initial = true
    let paging = true
    setLoading(true)
    setPartial(false)
    ranges.current = []
    selected.current = -1
    setCount(0)
    setIndex(-1)

    const scan = (): void => {
      if (cancelled || paging || !target.flow.isConnected) return
      const prior = ranges.current[selected.current]
      const matches = findTranscriptRanges(target.flow, query)
      const retained = prior
        ? matches.findIndex(
            (range) =>
              range.startContainer === prior.startContainer && range.startOffset === prior.startOffset,
          )
        : -1
      const next =
        matches.length === 0
          ? -1
          : retained >= 0
            ? retained
            : Math.min(Math.max(selected.current, 0), matches.length - 1)
      ranges.current = matches
      selected.current = next
      setCount(matches.length)
      setIndex(next)
      paintHighlights(matches, next)
      const match = matches[next]
      if (initial && match) revealRange(target.scroller, match, panel.current?.offsetHeight ?? 0)
      initial = false
    }
    const schedule = (): void => {
      window.clearTimeout(timer)
      timer = window.setTimeout(scan, 80)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(target.flow, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['hidden', 'aria-hidden', 'class', 'style', 'data-turn-process-hidden'],
    })
    // Use the already-retained session. No global search, network scraping or private store.
    const load = async (): Promise<void> => {
      const binding = ctx.sessions.binding(sessionId)
      const session = binding?.session
      if (!session) {
        if (!cancelled) setPartial(true)
      } else {
        try {
          while (!cancelled && session.getSnapshot().hasMore) {
            const before = binding.eventSource.getSnapshot().entries[0]?.seq
            const state = session.getSnapshot()
            if (state.historyLoadStatus === 'pendingConsumption') session.consumeOlder()
            else if (state.historyLoadStatus === 'loading') {
              await new Promise((resolve) => window.setTimeout(resolve, 100))
              continue
            } else await session.loadOlder()
            if (cancelled) return
            const after = session.getSnapshot()
            if (
              after.historyLoadStatus === 'error' ||
              (after.hasMore && before === binding.eventSource.getSnapshot().entries[0]?.seq)
            ) {
              setPartial(true)
              break
            }
          }
        } catch {
          if (!cancelled) setPartial(true)
        }
      }
      if (cancelled) return
      // History publishing precedes React's DOM commit; allow two frames and
      // keep observing subsequent streaming and disclosure changes.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (cancelled) return
          paging = false
          setLoading(false)
          scan()
        })
      })
    }
    // Debounce typing so IME and rapid edits don't start repeated paging.
    const start = window.setTimeout(() => void load(), 150)
    return () => {
      cancelled = true
      window.clearTimeout(start)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      observer.disconnect()
      clearHighlights()
    }
  }, [opened, query, sessionId, ctx])

  useEffect(() => {
    if (!opened) return
    // Let DSH's native input adapter gate dialogs; the local input handles
    // Escape even if it was consumed before the fixed observer.
    return ctx.shortcuts.observeFixedInput((input) => {
      if (
        input.type !== 'keydown' ||
        input.context.modal !== null ||
        input.gesture.code !== 'Escape' ||
        input.gesture.composing ||
        composing.current ||
        input.gesture.defaultPrevented
      )
        return
      input.consume()
      close()
    })
  }, [opened, ctx])

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.nativeEvent.isComposing || composing.current) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      event.stopPropagation()
      move(event.shiftKey ? -1 : 1)
    }
  }

  if (!opened) return null
  const disabled = loading || count === 0
  return createPortal(
    <>
      <style>{`
        ::highlight(better-shortcut-find-all) { background-color: #ffed9b; color: #27231a; }
        ::highlight(better-shortcut-find-current) { background-color: #f3a540; color: #27231a; }
        [data-better-shortcut-find] button:hover:not(:disabled) { background: color-mix(in srgb, currentColor 9%, transparent); }
        [data-better-shortcut-find] button:focus-visible, [data-better-shortcut-find] input:focus-visible { outline: 2px solid #6796ef; outline-offset: -2px; }
      `}</style>
      <div
        ref={panel}
        data-better-shortcut-find=""
        role="search"
        aria-label={t('find.label')}
        style={{ ...PANEL, ...position }}
      >
        <div style={BAR}>
          <div style={FIELD}>
            <Icon kind="search" />
            <input
              ref={input}
              aria-label={t('find.label')}
              placeholder={t('find.label')}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                if (!composing.current) setQuery(event.target.value)
              }}
              onCompositionStart={() => {
                composing.current = true
              }}
              onCompositionEnd={(event) => {
                composing.current = false
                setDraft(event.currentTarget.value)
                setQuery(event.currentTarget.value)
              }}
              onKeyDown={onKeyDown}
              style={INPUT}
            />
            <span
              aria-live="polite"
              title={loading ? t('find.loading') : partial ? t('find.partial') : undefined}
              style={COUNT}
            >
              {loading
                ? '…'
                : query.trim()
                  ? `${count === 0 ? 0 : index + 1} / ${count}${partial ? '+' : ''}`
                  : ''}
            </span>
          </div>
          <button
            type="button"
            style={BUTTON}
            disabled={disabled}
            aria-label={t('find.previous')}
            title={t('find.previous')}
            onClick={() => move(-1)}
          >
            <Icon kind="up" />
          </button>
          <button
            type="button"
            style={BUTTON}
            disabled={disabled}
            aria-label={t('find.next')}
            title={t('find.next')}
            onClick={() => move(1)}
          >
            <Icon kind="down" />
          </button>
          <span style={COUNT}>Esc</span>
          <button
            type="button"
            style={BUTTON}
            aria-label={t('find.close')}
            title={t('find.close')}
            onClick={() => close()}
          >
            <Icon kind="close" />
          </button>
        </div>
        <div style={LEGEND}>
          <span style={{ ...SWATCH, background: '#ffed9b' }} />
          {t('find.other')}
          <span style={{ ...SWATCH, background: '#f3a540' }} />
          {t('find.current')}
        </div>
      </div>
    </>,
    document.body,
  )
}

function Icon({ kind }: { kind: 'search' | 'up' | 'down' | 'close' }) {
  const paths = {
    search: 'M11 11l4 4M12 7.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0',
    up: 'm4 10 4-4 4 4',
    down: 'm4 6 4 4 4-4',
    close: 'm4 4 8 8M12 4l-8 8',
  }
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[kind]} />
    </svg>
  )
}

const PANEL: CSSProperties = {
  position: 'fixed',
  zIndex: 40,
  display: 'flex',
  flexDirection: 'column',
  padding: 6,
  gap: 4,
  border: '1px solid var(--dsw-alias-border-primary, #dedfe3)',
  background: 'var(--dsw-alias-bg-primary, Canvas)',
  color: 'var(--dsw-alias-label-primary, CanvasText)',
  boxShadow: '0 2px 12px #0002',
  borderRadius: 8,
  boxSizing: 'border-box',
  font: 'inherit',
}
const BAR: CSSProperties = { display: 'flex', alignItems: 'center', gap: 4 }
const FIELD: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  border: '1px solid var(--dsw-alias-border-primary, #dedfe3)',
  borderRadius: 5,
  padding: '2px 6px',
  minWidth: 0,
  flex: '1',
  height: 28,
}
const INPUT: CSSProperties = {
  flex: 1,
  width: 0,
  minWidth: 0,
  color: 'inherit',
  background: 'transparent',
  border: 0,
  padding: '3px 2px',
  font: 'inherit',
  fontSize: 13,
}
const COUNT: CSSProperties = {
  color: 'var(--dsw-alias-label-secondary, GrayText)',
  fontSize: 11,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
}
const BUTTON: CSSProperties = {
  display: 'grid',
  placeItems: 'center',
  border: 0,
  background: 'transparent',
  color: 'inherit',
  padding: 3,
  borderRadius: 4,
  width: 27,
  height: 27,
  flexShrink: 0,
  cursor: 'pointer',
}
const LEGEND: CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
  fontSize: 10,
  color: 'var(--dsw-alias-label-secondary, GrayText)',
  gap: 5,
  paddingRight: 4,
}
const SWATCH: CSSProperties = { display: 'inline-block', width: 10, height: 10, borderRadius: 2 }

/** Install a native, session-scoped header slot and host shortcut command. */
export function installFind(ctx: Context): void {
  const controllers = new Map<SessionId, FindController>()
  const t = ctx.locale.bind(NS)
  const open = (): boolean => {
    if (ctx.layout.panelInfo.getSnapshot().activePanelId !== null) return false
    for (const [id, controller] of controllers) {
      if (chatSurface(id) && controller.open()) return true
    }
    return false
  }
  ctx.effect(
    () =>
      ctx.slots.inject('conversation.session.header.utilities', () =>
        ctx.slots.register(
          {
            name: 'conversation.session.header.utilities',
            id: 'better-shortcut-find',
            order: 100,
            inject: () => ({ ctx, controllers, t }),
          },
          (props: FindProps) => <FindBar key={props.sessionId} {...props} />,
        ),
      ),
    'dsh-better-shortcut: conversation find slot',
  )

  if (ctx.shortcuts.runtime === 'web') {
    // Browser policy disallows primary+F as an editable Web command. The
    // native fixed-input adapter consumes it only in our actual chat surface.
    const binding = normalizeBinding(BINDING, ctx.shortcuts.platform)
    ctx.effect(
      () =>
        ctx.shortcuts.registerFixed({
          id: COMMAND,
          label: () => t('find.label'),
          keys: presentBinding(binding, ctx.shortcuts.platform).keys,
          bindings: [binding],
          group: 'application',
        }),
      'dsh-better-shortcut: fixed find',
    )
    ctx.effect(
      () =>
        ctx.shortcuts.observeFixedInput((input) => {
          if (input.type !== 'keydown' || input.context.modal !== null) return
          const g = input.gesture
          const primary = ctx.shortcuts.platform === 'macos' ? g.meta && !g.control : g.control && !g.meta
          if (
            g.code === 'KeyF' &&
            primary &&
            !g.alt &&
            !g.shift &&
            !g.repeat &&
            !g.composing &&
            !g.defaultPrevented &&
            open()
          )
            input.consume()
        }),
      'dsh-better-shortcut: fixed find input',
    )
  } else {
    ctx.effect(
      () =>
        ctx.shortcuts.register({
          id: COMMAND,
          label: () => t('find.label'),
          aliases: ['find in conversation', '搜索当前对话'],
          defaults: { 'desktop:macos': BINDING, 'desktop:windows': BINDING, 'desktop:linux': BINDING },
          regions: ['page', 'editable'],
          modals: [],
          resolve(context) {
            if (
              context.modal !== null ||
              ctx.layout.panelInfo.getSnapshot().activePanelId !== null ||
              ![...controllers.keys()].some((id) => chatSurface(id))
            )
              return { status: 'pass' }
            return {
              status: 'handled',
              run: () => {
                open()
              },
            }
          },
        }),
      'dsh-better-shortcut: find command',
    )
  }
}
