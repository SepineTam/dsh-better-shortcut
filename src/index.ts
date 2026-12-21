import type { Context } from '@deepseek-ai/cordis'

/** Host-side plugin name; all user-facing behavior lives in the browser entry. */
export const name = 'dsh-better-shortcut'

/**
 * Host placeholder. Number-key switching is entirely a client feature, so the
 * Host half only has to exist for the bundle to mount.
 */
export function apply(_ctx: Context): void {
  // Intentionally empty until a Host capability is needed.
}
