# md2ppt

一款 AI 友好的确定性 Markdown-to-HTML PPT 编译器，将标准 Markdown 与极简版式指令编译为完全离线、单文件自包含、16:9 精准等比缩放的 HTML 演示文稿。

## 核心能力

- **同构编译管线（`@md2ppt/core`）**：分页器、Slide AST 解析、`:::slot` 插槽提取、Shiki 静态代码高亮与单文件组装。
- **双轴插件体系（`@md2ppt/themes`）**：10 套高频版式（`cover`、`toc`、`section`、`default`、`two-cols`、`steps`、`grid`、`quote`、`image-side`、`end`）与 5 套视觉主题（`cosmos-course`、`swiss-editorial`、`minimal-light`、`cyber-dark`、`editorial-warm`）。
- **零框架演示运行时（`@md2ppt/runtime`）**：16:9 / 4:3 等比缩放、键盘与触控翻页、缩略图总览与演讲者备注。
- **本地 CLI（`md2ppt`）**：`build` 离线打包、`dev` 本地 SSE 热预览、`themes` 列表、`spec` AI 写作规范生成与 `init` 示例初始化。

## 快速开始

运行前提：Node.js >= 20（当前验证环境为 Node v26 + npm 11）。

```bash
npm install
npm run build
npm test
```

## 使用示例

```bash
# 1. 初始化示例源稿
node packages/cli/dist/index.js init sources/my-talk.md

# 2. 启动本地 SSE 热预览
node packages/cli/dist/index.js dev sources/my-talk.md -t cosmos-course --open

# 3. 严格模式编译为离线单文件 HTML
node packages/cli/dist/index.js build sources/my-talk.md -t cosmos-course -o dist/my-talk.html --strict

# 4. 查看可用主题与版式 / 导出 AI 写作规范
node packages/cli/dist/index.js themes
node packages/cli/dist/index.js spec -o docs/guides/theme-and-layout-spec.md
```

## 相关文档

- [项目进度与验证](ROADMAP.md)
- [产品与架构设计方案](docs/architecture/product-architecture.md)
- [主题与版式规范](docs/guides/theme-and-layout-spec.md)
- [AI 制稿与交付工作流](workflows/README.md)
- [Markdown 源稿目录说明](sources/README.md)
- [AI 协作与工程规范](AGENTS.md)
