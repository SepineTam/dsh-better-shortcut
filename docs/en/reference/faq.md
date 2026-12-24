# FAQ

## Why does pressing a number not change the conversation?

Check these in order:

1. **The requested position does not exist.** Hold the modifier again and check the hints. If you see only 1 and 2, pressing 9 cannot open a conversation. Expand a group or choose one of the available positions.
2. **The target conversation is already open.** If the main view is showing the title beside hint 2, pressing ⌘2 or Ctrl+2 intentionally leaves it unchanged. Open conversation 1 first, then try the shortcut for 2 and check that the title changes. See [Quick Start](../quick-start.md).
3. **A dialog is open.** Close the dialog before switching. A normal Plugins panel is different: when no dialog is open, the shortcut can bring your conversation back into the main view.

If none of these applies, check that the plugin is enabled and the key binding is available on your [platform](../guide/platforms.md).

## Why do I not see numbers?

Open the sidebar, expand a group containing non-blank conversations, and hold Command (macOS) or Ctrl (Windows/Linux). Confirm that the plugin is enabled and the running DSH version satisfies its declared compatibility range. Hints are hidden normally, when shortcut preferences are not ready, or when an editable binding is unbound or conflicts.

## Why does Command/Ctrl + number switch browser tabs?

Web browsers reserve these keys. Use DSH Desktop for the defaults; see [platform support](../guide/platforms.md) if you use Web.

## Why did a conversation's number change?

Numbers represent current positions, not session identities. Moving, folding or removing a row can change later positions. Read the hints again before switching.

## Can I switch to the tenth conversation?

No. Only slots 1–9 are registered. You can select the tenth row normally or change the sidebar arrangement.

## What if hints remain after releasing the modifier?

Release the key, move the pointer inside DSH or switch focus away and back. The modifier observer clears stale state on appropriate key or pointer events, blur and document hiding. Check for plugin updates, which may include fixes for modifier release and keypad handling. See the [changelog](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md).

## How do I report a problem?

Open a [GitHub issue](https://github.com/SepineTam/dsh-better-shortcut/issues). Include the DSH and plugin versions, OS, Desktop/Web runtime, keyboard layout, exact keys, sidebar state, and a screenshot or short recording with private conversation titles removed.

## I cannot find the package. Where do I search?

Open DSH's Plugins page, select Add plugin, and enter the full package name `dsh-better-shortcut` in the package name/address field. It does not belong in DSH's conversation search. If you use Discover instead, it will only search the indexes you have added, so a missing Discover result does not mean that the npm package is unavailable.

## Installation failed. What should I check first?

Use the error shown by DSH's installer to decide what to try:

| Installer message or symptom | Next action |
| --- | --- |
| Package unavailable / not found | Check spelling and whether your selected npm registry can access the package. Try DSH's official npm source. |
| Network disconnect or timeout | Reconnect the network and use a reachable registry in DSH's installer. |
| Incompatible DSH version | Check your DSH version against the plugin's current [npm package metadata](https://www.npmjs.com/package/dsh-better-shortcut). Choose a compatible version or update DSH. |
| Installed but not working | First verify that the bundle is enabled in the same profile used by the current window. |
| Plugin enabled, no hints | Verify Desktop vs Web, open the sidebar, expand groups and hold the correct modifier. |

If the package has been installed but not enabled, enabling it is enough; you do not need to reinstall it.

## How can I temporarily stop using the shortcuts?

Return to Plugins and turn off the dsh-better-shortcut bundle. Check that you can no longer reveal its hints by holding the modifier. Your existing conversations belong to DSH, not this plugin, and the plugin does not delete them when disabled. Re-enable the bundle when you want to use the shortcuts again.
