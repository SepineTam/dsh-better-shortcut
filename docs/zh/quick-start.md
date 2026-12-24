# 快速开始

## 1. 确认 DSH 版本

使用满足 `^0.3.0-rc.4` 的 DSH Desktop（dsh-better-shortcut 1.0.3 声明的兼容范围）。使用 Node.js 运行 DSH 时，插件声明的 Node.js 版本要求为 24 或更高。插件本身不会安装 DSH。

默认切换键位针对 Desktop；[Web 不提供默认键位](guide/platforms.md)。

## 2. 安装并启用

在 DSH 打开插件面板，通过添加插件功能安装 npm 包：

```text
dsh-better-shortcut@1.0.3
```

在确认界面核对包名和版本，完成安装，再在当前 DSH 配置中启用该 bundle。若 npm 源不可用，可在 DSH 安装器中选用受支持的安装源。包已发布至 [npm](https://www.npmjs.com/package/dsh-better-shortcut)。

DSH bundle 的安装与启用由宿主的插件管理界面负责；全局执行 `npm install` 并不等于在 DSH 中启用插件。

## 3. 第一次切换

1. 打开工作区侧栏，确保展开的分组中至少有两个已有的非空白会话。
2. 在 macOS 按住 Command，Windows/Linux 按住 Ctrl，查看符合条件的会话旁的提示。
3. 保持修饰键按下，同时按数字 2。
4. 确认主界面显示编号为 2 的会话，松开修饰键后提示消失。

更多见[快捷键表](supported-shortcuts.md)与[会话切换指南](guide/command-number.md)。若未显示提示或快捷键被其他界面响应，查看[常见问题](reference/faq.md)。
