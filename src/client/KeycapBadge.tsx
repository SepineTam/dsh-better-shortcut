/** Codex-style keycap hint seated in the sidebar session row's trailing decoration slot. */
import type { Shortcuts } from '@deepseek-ai/dsh-client-shortcuts/client'
import { type CSSProperties, useEffect, useRef, useSyncExternalStore } from 'react'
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
  /** Tracks whether the platform primary modifier is currently held. */
  readonly reveal: ModifierReveal
}

const BASE_STYLE: CSSProperties = {
  display: 'inline-flex',
  flex: 'none',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  height: '18px',
  minWidth: '24px',
  padding: '0 6px',
  borderRadius: '6px',
  backgroundColor: 'color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent)',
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
}

const HIDDEN_STYLE: CSSProperties = { display: 'none' }

/**
 * Render the effective keycap hint at this row's visible position while the
 * primary modifier is held.
 *
 * The span always stays mounted, even when this row is not numbered or its
 * binding is unusable: mounting is the visibility signal that feeds the
 * registry, so unmounting on "nothing to show" would deadlock discovery.
 *
 * @param props - row identity and shared registry/service.
 * @returns a decorative keycap pill, or a hidden anchor while unnumbered.
 */
export function KeycapBadge({ sessionId, registry, shortcuts, reveal }: KeycapBadgeProps) {
  const anchor = useRef<HTMLSpanElement | null>(null)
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
  return (
    <span ref={anchor} aria-hidden="true" style={visible ? BASE_STYLE : HIDDEN_STYLE}>
      {visible ? keycap : ''}
    </span>
  )
}
