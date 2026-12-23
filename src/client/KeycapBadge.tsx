/** Codex-style keycap hint overlaid above the sidebar session row. */
import type { Shortcuts } from '@deepseek-ai/dsh-client-shortcuts/client'
import { type CSSProperties, useEffect, useRef, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { fixedKeycapAt, keycapAt } from './keycaps.js'
import type { ModifierReveal } from './reveal.js'
import type { RowRegistry } from './row-registry.js'

/** Props supplied by the slot owner plus this plugin's shared browser state. */
export interface KeycapBadgeProps {
  /** Session this row shows; supplied by the workspace sidebar. */
  readonly sessionId: string
  /** Live registry of rows currently rendering a trailing occupant. */
  readonly registry: RowRegistry
  /** Host shortcuts service whose catalog owns the effective bindings. */
  readonly shortcuts: Shortcuts
  /** Tracks whether the primary platform modifier is currently held. */
  readonly reveal: ModifierReveal
}

/** Height of the floating overlay strip; the pill is centered inside it. */
const OVERLAY_HEIGHT = 24
/** Horizontal inset matching the host's session-row padding. */
const ROW_INSET = 8
/** Above the sidebar (z-index 30) but below hover cards, menus and modals (100+). */
const OVERLAY_Z_INDEX = 35

const HIDDEN_STYLE: CSSProperties = { display: 'none' }

const OVERLAY_STYLE: CSSProperties = {
  position: 'fixed',
  zIndex: OVERLAY_Z_INDEX,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  boxSizing: 'border-box',
  height: OVERLAY_HEIGHT,
  paddingLeft: '32px',
  background:
    'linear-gradient(to left, var(--better-shortcut-mask, var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, Canvas))) 0%, var(--better-shortcut-mask, var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, Canvas))) 62%, transparent 100%)',
  color: 'var(--dsw-alias-label-secondary)',
  fontFamily: 'inherit',
  fontSize: '11px',
  fontWeight: 500,
  fontVariantNumeric: 'tabular-nums',
  lineHeight: '18px',
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  userSelect: 'none',
  pointerEvents: 'none',
  visibility: 'hidden',
}

const PILL_STYLE: CSSProperties = {
  display: 'inline-flex',
  flex: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  height: '18px',
  minWidth: '24px',
  padding: '0 6px',
  borderRadius: '6px',
  backgroundColor:
    'var(--dsw-alias-interactive-bg-hover-solid, var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, Canvas)))',
  color: 'var(--dsw-alias-label-secondary)',
  boxShadow: 'inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent)',
}

/** Find the ancestors whose overflow clips the row (for example the sidebar scroller). */
function clippingAncestors(row: Element): HTMLElement[] {
  const clips: HTMLElement[] = []
  for (let node = row.parentElement; node !== null; node = node.parentElement) {
    const style = window.getComputedStyle(node)
    const clipsX = style.overflowX !== '' && style.overflowX !== 'visible'
    const clipsY = style.overflowY !== '' && style.overflowY !== 'visible'
    if (clipsX || clipsY) clips.push(node)
  }
  return clips
}

/**
 * Position the floating hint over the right edge of its row. The hint lives in
 * a body-level layer, so it neither takes flex width from the title nor gets
 * hidden by the host's `.rowResting:hover { display: none }` rule.
 */
export function positionHintOverlay(
  overlay: HTMLElement,
  anchor: Element,
  clips: readonly HTMLElement[] = clippingAncestors(anchor),
): void {
  const row = anchor.closest('[role="treeitem"]')
  if (!(row instanceof HTMLElement)) {
    overlay.style.visibility = 'hidden'
    return
  }
  const rect = row.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) {
    overlay.style.visibility = 'hidden'
    return
  }
  let top = 0
  let bottom = window.innerHeight
  let left = 0
  let right = window.innerWidth
  for (const clip of clips) {
    const clipRect = clip.getBoundingClientRect()
    top = Math.max(top, clipRect.top)
    bottom = Math.min(bottom, clipRect.bottom)
    left = Math.max(left, clipRect.left)
    right = Math.min(right, clipRect.right)
  }
  const centerY = rect.top + rect.height / 2
  const centerX = rect.left + rect.width / 2
  if (centerY < top || centerY > bottom || centerX < left || centerX > right) {
    overlay.style.visibility = 'hidden'
    return
  }
  const nextTop = `${Math.round(rect.top + (rect.height - OVERLAY_HEIGHT) / 2)}px`
  const nextRight = `${Math.round(window.innerWidth - rect.right + ROW_INSET)}px`
  const activeMask =
    'var(--dsw-alias-interactive-bg-hover-solid, var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, Canvas)))'
  const restingMask = 'var(--dsw-specific-sidebar-fill, var(--dsw-alias-bg-base, Canvas))'
  const mask =
    row.getAttribute('aria-selected') === 'true' || row.matches(':hover') ? activeMask : restingMask
  if (overlay.style.getPropertyValue('--better-shortcut-mask') !== mask) {
    overlay.style.setProperty('--better-shortcut-mask', mask)
  }
  if (overlay.style.top !== nextTop) overlay.style.top = nextTop
  if (overlay.style.right !== nextRight) overlay.style.right = nextRight
  if (overlay.style.visibility !== 'visible') overlay.style.visibility = 'visible'
}

/**
 * Render the effective keycap hint at this row's visible position while the
 * primary modifier is held.
 *
 * A hidden anchor stays mounted inside the host's trailing slot, even when
 * this row is not numbered or its binding is unusable: mounting is the
 * visibility signal that feeds the registry, so unmounting on "nothing to
 * show" would deadlock discovery. The visible hint itself is portaled into a
 * body-level fixed overlay so it never changes row layout or title truncation.
 *
 * @param props - row identity and shared registry/service.
 * @returns a hidden anchor plus, while held, a floating overlay keycap.
 */
export function KeycapBadge({ sessionId, registry, shortcuts, reveal }: KeycapBadgeProps) {
  const anchor = useRef<HTMLSpanElement | null>(null)
  const overlay = useRef<HTMLSpanElement | null>(null)
  const snapshot = useSyncExternalStore(registry.subscribe, registry.getSnapshot, registry.getSnapshot)
  const revealed = useSyncExternalStore(reveal.subscribe, reveal.getSnapshot, reveal.getServerSnapshot)

  useEffect(() => {
    const element = anchor.current
    if (element === null) return
    return registry.attach(sessionId, element)
  }, [registry, sessionId])

  const position = snapshot.ranks.get(sessionId)
  const status = shortcuts.config.getSnapshot().status
  const keycap =
    position === undefined
      ? null
      : (keycapAt(shortcuts.catalog.getSnapshot(), status, position) ??
        fixedKeycapAt(shortcuts.fixedCatalog?.getSnapshot() ?? [], status, position))

  const visible = keycap !== null && revealed

  useEffect(() => {
    if (!visible) return
    const anchorElement = anchor.current
    const overlayElement = overlay.current
    if (anchorElement === null || overlayElement === null) return
    const row = anchorElement.closest('[role="treeitem"]')
    const clips = row === null ? [] : clippingAncestors(row)
    const update = (): void => {
      positionHintOverlay(overlayElement, anchorElement, clips)
    }
    update()
    let frame: number | undefined
    if (typeof window.requestAnimationFrame === 'function') {
      const loop = (): void => {
        update()
        frame = window.requestAnimationFrame(loop)
      }
      frame = window.requestAnimationFrame(loop)
    }
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame)
    }
  }, [visible])

  return (
    <>
      <span ref={anchor} aria-hidden="true" style={HIDDEN_STYLE} />
      {visible && typeof document !== 'undefined'
        ? createPortal(
            <span
              ref={overlay}
              aria-hidden="true"
              data-better-shortcut-hint={sessionId}
              style={OVERLAY_STYLE}
            >
              <span style={PILL_STYLE}>{keycap}</span>
            </span>,
            document.body,
          )
        : null}
    </>
  )
}
