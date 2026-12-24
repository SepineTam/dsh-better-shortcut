# 使用场景

以下三个场景使用 DSH Desktop 默认快捷键：macOS 为 Command（⌘），Windows/Linux 为 Ctrl。以侧栏当前显示的提示为准，不必记住某个会话的固定编号。

## 1. 在两个任务之间来回切换

**起始界面：**侧栏的展开分组中，按顺序显示两个非空白会话：Data cleaning（数据清洗）和 Literature notes（文献笔记）。主界面已打开 Data cleaning。

1. 按住 Command 或 Ctrl，确认 Data cleaning 旁是提示 1，Literature notes 旁是提示 2。
2. 保持修饰键按下并按数字 2（**⌘2** 或 **Ctrl+2**），然后松开。
3. 需要返回时，再次按住修饰键，确认 Data cleaning 仍是编号 1，按数字 1（**⌘1** 或 **Ctrl+1**）。

**预期结果：**主界面标题从 Data cleaning 变为 Literature notes，再返回 Data cleaning。松开修饰键后提示消失。切换不会发送消息，也不会改写原有会话。

![两个会话之间切换的示意图](../assets/switch-two-tasks.svg)

*示意图（非 Desktop 实机截图）：编号 2 打开 Literature notes。*

## 2. 折叠分组后重新确认编号

**起始界面：**第一个展开的分组中有 Data cleaning（编号 1）；第二个展开分组中有 Literature notes（编号 2）和 Draft（草稿，编号 3）。三个都是已有且符合条件的会话，主界面打开 Literature notes。

1. 按住 Command 或 Ctrl，确认三个编号，然后松开修饰键。
2. 点击第一个分组的折叠按钮，隐藏 Data cleaning，保持第二个分组展开。
3. 再次按住修饰键，确认 Literature notes 现在提示 1，Draft 提示 2。
4. 保持修饰键按下并按数字 2（**⌘2** 或 **Ctrl+2**），然后松开。

**预期结果：**折叠后的 Data cleaning 不再占用位置，剩余会话重新编号；主界面标题从 Literature notes 变为 Draft。如果实际顺序不同，以折叠后显示的提示为准。

![折叠分组后重新编号的示意图](../assets/fold-and-rerank.svg)

*示意图（非 Desktop 实机截图）：折叠第一个分组后，剩余符合条件的会话重新编号。*

## 3. 从插件面板返回会话

**起始界面：**主界面已打开 Data cleaning，其会话行提示编号 1；侧栏保持展开，会话没有归档。

1. 点击主导航中的**插件（Plugins）**，确认主区域显示插件面板。如果有对话框打开，先关闭。
2. 按住 Command 或 Ctrl，查看 Data cleaning 旁的快捷键提示。
3. 如果它仍提示 1，按 **⌘1** 或 **Ctrl+1**，然后松开修饰键。

**预期结果：**插件面板退出，主界面回到 Data cleaning 并显示其会话标题。即使进入插件面板前打开的也是 Data cleaning，也可以通过快捷键返回。

![从其他主面板返回会话的示意图](../assets/return-from-panel.svg)

*示意图（非 Desktop 实机截图）：按对应快捷键恢复会话界面。*

编号规则见[会话切换](guide/command-number.md)，快捷键未改变界面时查看[常见问题](reference/faq.md)。
