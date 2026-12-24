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

## Step 5: Try it in your workspace

Return to your normal conversation workspace. The plugin does not create a button or a new conversation. It adds keyboard operations to the conversation rows you already have.

1. Expand a group in the left sidebar that has at least two conversations with messages.
2. Click one of those conversations to focus the DSH window.
3. Hold down the appropriate modifier without pressing a number yet.
    - **macOS:** hold Command (⌘).
    - **Windows or Linux:** hold Control (Ctrl).
4. Look at the conversation rows on the left. You should see shortcut hints beside eligible conversations, starting from the top.
5. While holding the same key, press **2**. Then release both keys.

Expected result: the conversation with the second hint opens in the main area. The hints disappear when you release the modifier.

!!! note
    Numbering represents the order of the rows, not their names. If you only see a hint for 1, there may be only one eligible conversation. Open or expand another existing conversation before testing 2.

### Verify that the plugin is running

You can also click the name of the installed plugin to open its details. Look for **Components** and the green **Running** status. The version and source information are visible on this page as well.

![Actual plugin details with one component running](../assets/install-06-running.png)

*If the green status is present, the plugin component is running. If the enable switch is off, turn it on and return to your conversation sidebar.*

### Did it work?

| Check | What success looks like |
| --- | --- |
| Installed | The package appears in Plugins |
| Enabled | The plugin is on in the current DSH profile |
| Reveal | Holding the modifier shows keyboard hints |
| Switch | Pressing the number opens its corresponding conversation |
| Release | The hints disappear when you let go |

If all five are true, you're ready. Explore [Use Cases](use-case.md) next. If not, use the [FAQ](reference/faq.md) to find the failed step, rather than reinstalling everything.
