# 使用场景

下面的例子说明位置编号规则，并非永久绑定会话。配图为操作示意图，而非 DSH Desktop 实机截图。

## 在两个任务之间切换

展开的侧栏分组中按顺序显示两个非空白会话：“Data cleaning（数据清洗）” 与 “Literature notes（文献笔记）”。

按住主修饰键，找到第二个提示，再按数字 2。预期结果：主界面显示 Literature notes。再次按住修饰键并按 1，可返回 Data cleaning。

![示意图：按下 Command 和数字 2，进入第二个会话](../assets/switch-two-tasks.svg)

## 在分组折叠后切换

第一个分组中有 Data cleaning；另一个分组中有 Literature notes 和 Draft（草稿）。折叠第一个分组，再按住主修饰键查看新编号。假设三个会话原本都符合条件且后两个仍在布局中，预期结果是 Literature notes 变为编号 1，Draft 变为编号 2。

![示意图：折叠第一个分组后重新编号](../assets/fold-and-rerank.svg)

## 从其他主面板返回会话

保留侧栏中的已有会话，打开插件等其他主面板，并按住主修饰键，再按目标会话对应的数字。预期结果：DSH 返回所选会话，而非停留在主面板中。如果打开的是模态对话框，先关闭对话框再切换。

![示意图：按下对应快捷键返回会话](../assets/return-from-panel.svg)

编号资格见[会话切换](guide/command-number.md)，遇到问题时查看[常见问题](reference/faq.md)。
