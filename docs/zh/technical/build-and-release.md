# 构建与发布

## 构建插件

克隆仓库，使用 Node.js 24 或更新版本，然后执行：

```sh
npm ci
npm run typecheck
npm run build
npm pack --dry-run
```

`npm run build` 会清理 `dist/`，执行 TypeScript 编译，再由 esbuild 将浏览器入口打包成 `dist/client.bundle.js`。客户端面向 ES2022，封装为 DSH 模块加载器支持的格式；React/React DOM 由宿主提供。开发分支的 npm 包包含编译输出、`cordis.patch.yml` 和 `icon.svg`。

`npm run dev` 监控 `src/` 并重新构建产物，但不会自动在 DSH 中安装或重载插件。每次构建后使用兼容版本的 DSH 验证，发布前测试会话切换、松开修饰键、macOS/Windows 的小键盘、分组折叠及其他面板返回会话等行为。

## 发布

Release 工作流在推送至 `main` 时运行 Release Please。创建 release 后，发布任务在 Node 24 中安装依赖并执行 `npm publish --provenance`，prepack 脚本重新构建 npm 包。仅合并文档并不代表发布新的插件版本。已发布变更见[变更日志](https://github.com/SepineTam/dsh-better-shortcut/blob/main/CHANGELOG.md)。

## 文档

文档使用 MkDocs Material 和基于文件夹的 i18n 插件。每篇页面在 `docs/en/` 和 `docs/zh/` 中具有相同相对路径；英文定义导航，中文导航名称在 `nav_translations` 中维护。

从仓库根目录执行：

```sh
python -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r docs/requirements.txt
mkdocs build --strict
mkdocs serve
```

检查两种语言、内部链接和截图，并一并提交。GitHub Pages 部署配置在推送至 `main` 后执行；文档 PR 本身不会立即上线。
