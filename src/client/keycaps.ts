/** Shortcut command identity and effective keycap text shown on each row. */
import type {
  ShortcutCatalogEntry,
  ShortcutCommandId,
  ShortcutFixedCatalogEntry,
} from '@deepseek-ai/dsh-client-shortcuts/client'
import { MAX_SWITCH_SLOTS } from './numbering.js'

/**
 * Stable command id prefix; slot N is `<prefix>.slot-N`.
 *
 * DSH Desktop validates every command id against
 * `^[a-z][a-zA-Z0-9-]*(?:\.[a-zA-Z][a-zA-Z0-9-]*)+$` before persisting or
 * dispatching native key bindings. Each dotted segment must start with a
 * letter, so a bare numeric segment such as `.1` makes the whole catalog
 * invalid on macOS/Windows Desktop. Keep `slot-` in front of the digit.
 */
export const COMMAND_ID_PREFIX = 'better-shortcut.switch'

/** Pattern enforced by the DSH Desktop native shortcuts bridge (0.3.0-rc.4). */
export const NATIVE_COMMAND_ID_PATTERN = /^[a-z][a-zA-Z0-9-]*(?:\.[a-zA-Z][a-zA-Z0-9-]*)+$/u

/**
 * Build the 1-based position command id for slot `position`.
 *
 * @param position - visible 1-based position, 1 through {@link MAX_SWITCH_SLOTS}.
 * @returns branded shortcut command id accepted by the native bridge and settings editor.
 */
export function switchCommandId(position: number): ShortcutCommandId {
  return `${COMMAND_ID_PREFIX}.slot-${position}` as ShortcutCommandId
}

/** All position commands in ascending order. */
export const SWITCH_COMMAND_IDS: readonly ShortcutCommandId[] = Array.from(
  { length: MAX_SWITCH_SLOTS },
  (_, index) => switchCommandId(index + 1),
)

/**
 * Whether the shortcuts service has accepted its configuration and may dispatch.
 *
 * @param status - accepted preferences status from the shortcuts service.
 * @returns true only for a ready configuration.
 */
export function shortcutsReady(status: string): boolean {
  return status === 'ready'
}

/**
 * Keycap label for a catalog row, or null when the row must not advertise a working key.
 *
 * @param entry - effective catalog entry for one slot command.
 * @returns the joined physical keycaps (for example `⌘1`), or null if unbound,
 *   invalid, conflicting, or not yet loaded.
 */
export function keycapOfEntry(entry: ShortcutCatalogEntry | undefined): string | null {
  if (entry === undefined) return null
  if (entry.binding === null) return null
  if (entry.issue !== null || entry.conflicts.length > 0) return null
  if (entry.keys.length === 0) return null
  return entry.keys.join('')
}

/**
 * Resolve the keycap shown at `position` from the live shortcuts catalog.
 *
 * @param catalog - effective shortcut catalog snapshot.
 * @param status - shortcuts configuration status.
 * @param position - 1-based visible position.
 * @returns effective keycap text, or null while not ready or unusable.
 */
export function keycapAt(
  catalog: readonly ShortcutCatalogEntry[],
  status: string,
  position: number,
): string | null {
  if (!shortcutsReady(status)) return null
  if (!Number.isInteger(position) || position < 1 || position > MAX_SWITCH_SLOTS) return null
  const id = switchCommandId(position)
  return keycapOfEntry(catalog.find((entry) => entry.id === id))
}

/**
 * Resolve the keycap shown at `position` from the non-editable fixed catalog.
 *
 * Desktop macOS/Windows use fixed shortcuts there so Electron's native chord
 * interception cannot swallow the modifier keyup that hides the hints.
 *
 * @param catalog - live fixed shortcut catalog snapshot.
 * @param status - shortcuts configuration status.
 * @param position - 1-based visible position.
 * @returns joined keycaps, or null while not ready or unbound.
 */
export function fixedKeycapAt(
  catalog: readonly ShortcutFixedCatalogEntry[],
  status: string,
  position: number,
): string | null {
  if (!shortcutsReady(status)) return null
  if (!Number.isInteger(position) || position < 1 || position > MAX_SWITCH_SLOTS) return null
  const entry = catalog.find((row) => row.id === switchCommandId(position))
  if (entry === undefined || entry.bindings.length === 0 || entry.keys.length === 0) return null
  return entry.keys.join('')
}

/** Physical key bindings for the desktop position commands. */
export interface PositionBinding {
  readonly code: string
  readonly modifiers: readonly ['primary']
}

/**
 * Default desktop binding for a slot: the platform primary modifier plus its digit.
 *
 * @param position - 1-based visible position, 1 through {@link MAX_SWITCH_SLOTS}.
 * @returns physical-key declaration for the shortcuts service.
 */
export function defaultBindingFor(position: number): PositionBinding {
  return { code: `Digit${position}`, modifiers: ['primary'] }
}

/**
 * Profiles that receive a default binding. Web is intentionally absent: browsers
 * keep primary+digit for tab switching and DSH's web policy rejects it as a default.
 *
 * @returns map of supported desktop profiles to their default binding.
 */
export function desktopDefaults(
  position: number,
): Record<`desktop:${'macos' | 'windows' | 'linux'}`, PositionBinding> {
  const binding = defaultBindingFor(position)
  return {
    'desktop:macos': binding,
    'desktop:windows': binding,
    'desktop:linux': binding,
  }
}
