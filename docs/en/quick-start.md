# Quick Start

This guide takes you from a normal DeepSeek Harness window to your first keyboard-only conversation switch. You don't need to write code or open a terminal to use the plugin.

!!! info "About these screenshots"
    The installation screenshots below come from a real DSH Web installation on a clean Linux profile. The installation flow is shared with Desktop. The Desktop keyboard steps are separate; the captured version numbers are examples, not requirements.

## Before you start

- Have DSH **Desktop** open on your computer. The browser version works differently because browsers use number shortcuts for tabs. See [Platforms](guide/platforms.md).
- Make sure you can see your conversations in the left sidebar. If you have only one conversation, prepare a second one to try switching.
- You need an internet connection when downloading the plugin. You can check the latest release on [npm](https://www.npmjs.com/package/dsh-better-shortcut).

DSH checks plugin compatibility when you install it. The latest requirements live in the package metadata, not in this guide. If the installation reports a version mismatch, check the [FAQ](reference/faq.md) before proceeding.

## Step 1: Open the plugin page

Start from the DSH main window. Find **Plugins** in the main navigation, and click it. This opens the page where DSH manages its own plugins and ones installed from other developers.

!!! tip
    The plugin is installed inside DSH, not in your browser extension store or system app store. Stay inside the DSH window.

![Actual DSH Plugins page with Add plugin in the top-right corner](../assets/install-01-plugins.png)

*The Plugins item is on the left; Add plugin is in the upper-right.*

## Step 2: Find the plugin

Click **Add plugin** on the Plugins page. In the installation dialog, find the package-name or address field. Copy the following name exactly into the field:

```text
dsh-better-shortcut
```

![Actual Add plugin dialog with the package name filled in](../assets/install-02-package-name.png)

*The package name is entered in the text field. The button at the bottom starts the installation.*

Do not copy a version number from a screenshot. DSH's installer uses the package name to resolve a release. If your DSH already has a plugin index that lists this package, you may also find it in Discover by searching for this exact name.

If you are asked to choose an npm registry, choose an accessible registry. The npm official registry is a good first choice; for a connection in mainland China, the mirror option may be more convenient. See [installation troubleshooting](reference/faq.md).

## Step 3: Install

Click **Install** and wait for DSH to complete the installation. Depending on the network, this may take a little while. The installed package name should be `dsh-better-shortcut`.

![Actual DSH installer checking the package](../assets/install-03-checking.png)

*Checking… means DSH is still resolving the package. Let it finish.*

![Actual installation success dialog with Installed title and Enable now button](../assets/install-04-installed.png)

*Installed and the green checkmark indicate a successful installation; the package version shown here was resolved at the time of capture.*

If DSH displays a compatibility or installation error instead, don't continue to the keyboard test yet. Read the error, then check the [corresponding FAQ](reference/faq.md).

## Step 4: Enable

Installing a package and enabling a plugin are separate operations.

After the installation succeeds, use **Enable now** if the installer offers it. Otherwise, return to the installed plugins list, select `dsh-better-shortcut`, and enable it there. The enabled state should remain on after closing the installation dialog.

![Actual Installed plugins list with dsh-better-shortcut enabled](../assets/install-05-enabled.png)

*Scroll down to Installed plugins if necessary. The switch on the far right of the dsh-better-shortcut row is on.*

!!! success "Check before continuing"
    The plugin appears in your installed list, and its enable switch is on. If the switch remains off, the plugin will not add shortcut hints to the sidebar.

### Verify that the plugin is running

You can also click the name of the installed plugin to open its details. Look for **Components** and the green **Running** status. The version and source information are visible on this page as well.

![Actual plugin details with one component running](../assets/install-06-running.png)

*If the green status is present, the plugin component is running. If the enable switch is off, turn it on and return to your conversation sidebar.*

## Step 5: Try your first conversation switch

Return to the normal DSH Desktop conversation workspace. The sidebar must show at least two existing conversations with messages in expanded groups. For this test, use two conversations with different titles so you can see the change.

1. Hold **Command (⌘)** on macOS or **Ctrl** on Windows/Linux, without pressing a number yet.
2. Check that the sidebar shows both shortcut hints **1** and **2**. Note the two conversation titles, then release the modifier.
3. Click the conversation that had hint **1**. Confirm that its title is displayed in the main conversation view.
4. Without clicking another conversation, hold the modifier again. Check that the target still has hint **2** (numbering may change when rows move). Press only **2** while keeping the modifier down: **⌘2** on macOS or **Ctrl+2** on Windows/Linux.
5. Look at the title in the main conversation view: it should change from conversation 1's title to conversation 2's title. Release the modifier; the hints should disappear.

!!! success "What proves the shortcut worked?"
    The title in the main view changed from the first selected conversation to the second, without a mouse click, and the hints disappeared on release.

!!! note "Already on number 2?"
    If conversation 2 is already displayed, pressing its own shortcut does not change the view. To test switching, start from a different conversation as instructed above. If you cannot see both hints, expand a group with more existing conversations and check the current numbering again.

### Did it work?

| Check | What success looks like |
| --- | --- |
| Installed | The package appears in Plugins |
| Enabled | The plugin is on in the current DSH profile |
| Reveal | Holding the modifier shows keyboard hints |
| Switch | The main conversation title changes from the title of 1 to the title of 2 |
| Release | The hints disappear when you let go |

If all five are true, you're ready. Explore [Use Cases](use-case.md) next. If not, use the [FAQ](reference/faq.md) to find the failed step, rather than reinstalling everything.
