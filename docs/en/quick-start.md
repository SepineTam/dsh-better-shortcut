# Quick Start

## 1. Check your DSH version

Use a DSH Desktop installation compatible with `^0.3.0-rc.4`, the range declared by dsh-better-shortcut 1.0.3. For a Node-based DSH installation the plugin declares Node.js 24 or later. DSH itself is not installed by this plugin.

The default switching chords are for Desktop; [Web has no default](guide/platforms.md).

## 2. Install and enable

In DSH, open the Plugins panel and use its add-plugin action to install the npm package:

```text
dsh-better-shortcut@1.0.3
```

Check the package name and version in the confirmation, complete installation, and enable the bundle in the current DSH profile. If a registry fails, use a supported registry in DSH's installer. The package is available on [npm](https://www.npmjs.com/package/dsh-better-shortcut).

The host's own plugin installation interface, not a global `npm install`, is responsible for installing and enabling the DSH bundle.

## 3. Try your first switch

1. Open the workspace sidebar with at least two existing, non-blank conversations in expanded groups.
2. Hold Command on macOS or Ctrl on Windows/Linux. Look for the hints on eligible conversations.
3. Press 2 while still holding the modifier.
4. Confirm the main view displays the second numbered conversation. Release the modifier and check the hints disappear.

See the [shortcut table](supported-shortcuts.md) and [conversation switching guide](guide/command-number.md). If the hint is missing or the wrong surface responds, check the [FAQ](reference/faq.md).
