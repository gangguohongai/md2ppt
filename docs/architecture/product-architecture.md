# md2ppt 产品与架构设计方案

> 状态：现行设计基线（待评审锁定）
> 更新时间：2026-12-05
> 项目名称：`md2ppt`
> 产品定位：AI 友好的确定性 Markdown-to-HTML PPT 编译器（纯本地 CLI + 同构核心引擎）

---

## 1. 产品设计

### 1.1 产品定位与核心价值

`md2ppt` 是一款面向技术人、内容创作者与 AI 工作流的本地命令行演示文稿编译器。它接收「90% 标准 Markdown + 10% 极简版式指令」的纯文本源稿，以完全确定性的方式编译为**离线单文件、零外网强依赖、16:9 精准等比缩放**的 HTML PPT。

核心价值体现在三点：

1. **写作与排版彻底分离**：作者或 AI 只需关注内容结构与极简版式声明，无需在 PPT 软件中反复拖拽对齐。
2. **天然适配 AI 协同出稿**：CLI 本身不耦合任何大模型 API 或密钥，而是由代码注册表自动生成标准化的 AI 写作规范（`md2ppt spec`），任何外部 Agent 读完规范即可稳定产出可直接编译的高颜值 `.md` 源稿。
3. **极致的交付与分享体验**：产物为单个离线 `.html` 文件，CSS、演示脚本与本地图片全部内联，发给任何人双击即可在浏览器全屏播放，彻底告别字体丢失、版本错乱与环境依赖。

### 1.2 目标用户与典型场景

- **AI 工作流与脚本集成**：先用 Claude Code / Agent / 自定义脚本将长文、调研报告或周报结构化为标准 Markdown，再通过 `md2ppt build` 一键批量编译为演示文稿。
- **技术分享与方案评审**：工程师在熟悉的编辑器中用 Markdown 编写技术方案、代码块与 Mermaid 架构图，配合 `md2ppt dev` 实时热预览，最后导出单文件 HTML 上台演示。
- **自媒体与内容表达**：创作者复用既有 Markdown 知识库，借助「视觉主题」一键换肤，快速把同一份内容转换为商务、科技或杂志风格的演示稿。

### 1.3 MVP 范围与非目标（Non-Goals）

**首版 MVP 包含**：

- 纯本地 CLI（`build`、`dev`、`themes`、`spec`、`init` 五条核心命令）。
- 自研同构四阶段编译管线（`@md2ppt/core`）。
- 8 套高频内置版式（Layout）与 3 套差异化视觉主题（Theme），支持 `--theme ./custom.css` 快速换肤。
- 零框架原生演示运行时（16:9 / 4:3 等比缩放、键盘与触控翻页、缩略图总览、演讲者备注、URL Hash 页码同步）。
- 本地图片自动 Base64 / SVG 内联、Shiki 构建期静态代码高亮、Mermaid 按需离线内联。

**首版明确不做（Non-Goals）**：

- 不在 CLI 内置大模型调用或模型 Key 管理（保持纯确定性编译器边界）。
- 不做浏览器内所见即所得可视化拖拽编辑器（底层核心按同构设计，保留未来扩展能力）。
- 不强制内置无头浏览器导出 PDF / PPTX（保持安装轻量，后续以独立插件按需扩展）。

---

## 2. 总体架构与数据流

### 2.1 五大架构原则

1. **核心同构、宿主隔离**：`@md2ppt/core` 不引用任何 Node.js 宿主 API（如 `fs`、`path`、`http`），确保未来接入 Web 端零重构。
2. **版式与视觉双轴解耦**：`Layout` 只定义结构与插槽，`Theme` 只定义视觉 Design Tokens 与局部装饰，换肤不破版、加版式全主题复用。
3. **单一真相源**：版式插槽、主题信息与 AI 提示均由代码注册表统一维护，文档规范自动生成，杜绝规范与实现漂移。
4. **离线单文件自包含**：默认零外部 CDN 强依赖，静态资源内联封装，打开即播。
5. **按需零负担**：普通图文 PPT 绝不携带重型依赖；代码高亮在构建期静态完成，Mermaid 仅在文档实际使用时才注入。

### 2.2 系统数据流

```mermaid
flowchart LR
    Input["Markdown 源码与本地资源"] --> CLI["CLI 宿主层 (packages/cli)"]
    CLI -->|"build / dev"| Core["同构编译核心 (packages/core)"]

    subgraph CorePipeline["自研四阶段编译管线"]
        S1["1. Splitter (分页与元信息提取)"] --> S2["2. Parser (Markdown 转 Slide AST)"]
        S2 --> S3["3. Renderer (版式填充 / 主题注入 / Shiki 高亮)"]
        S3 --> S4["4. Assembler (单文件 HTML 组装)"]
    end

    Core --> S1
    Themes["版式与主题包 (packages/themes)"] -->|"注册 Layout / Theme"| S3
    Runtime["演示运行时 (packages/runtime)"] -->|"内联 IIFE JS + CSS"| S4
    CLI -->|"Asset Resolver (图片 Base64 / SVG 内联)"| S4

    S4 --> OutHTML["离线单文件 HTML"]
    CLI -->|"dev 模式 (HTTP + SSE 热更新)"| Browser["本地浏览器实时预览"]
    Themes -->|"元数据导出"| Spec["AI 写作规范 (md2ppt spec)"]
```

### 2.3 四层职责边界

| 层级 | 对应包 | 职责范围 | 禁止事项 |
| --- | --- | --- | --- |
| 同构编译层 | `@md2ppt/core` | 分页、AST 解析、插槽提取、诊断校验、Layout/Theme 渲染、HTML 组装 | 严禁引用 `node:fs`、`node:path`、`node:http` 等宿主 API |
| 资产插件层 | `@md2ppt/themes` | 8 套内置版式（Layout）+ 3 套内置主题（Theme）+ 元数据规范 | 不包含打包逻辑、文件系统操作或 CLI 参数解析 |
| 浏览器运行时层 | `@md2ppt/runtime` | 固定画布等比缩放、翻页状态机、快捷键、缩略图总览、演讲者备注、触控 | 不引入重型前端框架（React/Vue），保持零外部运行时依赖 |
| 宿主交互层 | `md2ppt` (`packages/cli`) | 命令行解析、本地文件读写、图片内联解析、SSE 热预览服务、导出规范 | 不重复实现 Markdown 解析或版式拼接逻辑 |

---

## 3. Monorepo 仓库结构与依赖拓扑

采用 `pnpm workspace` 管理多包，依赖方向严格单向，杜绝循环依赖。

```mermaid
flowchart TD
    CLI["packages/cli (md2ppt)"] --> Core["packages/core (@md2ppt/core)"]
    CLI --> Themes["packages/themes (@md2ppt/themes)"]
    CLI --> Runtime["packages/runtime (@md2ppt/runtime)"]
    Themes --> Core
```

### 顶层目录规划

```text
md2ppt/
├── AGENTS.md                  # 项目级 AI 协作与工程约束
├── README.md                  # 产品介绍、快速上手与命令手册
├── ROADMAP.md                 # 里程碑进度与最近验证记录
├── package.json               # 根脚本与 workspace 配置
├── pnpm-workspace.yaml
├── tsconfig.base.json         # 共享严格 TypeScript 配置
├── docs/
│   ├── architecture/          # 正式架构设计文档
│   ├── guides/                # 主题开发指南、AI 协作出稿指南
│   └── plans/                 # 阶段实施计划
├── examples/                  # 真实样例 .md（覆盖全部 8 套版式与 Mermaid/代码）
└── packages/
    ├── core/                  # 纯同构核心编译引擎
    │   └── src/
    │       ├── ast/           # SlideDeck AST 与 Diagnostic 类型定义
    │       ├── splitter/      # 分页与 Frontmatter / 指令解析器
    │       ├── parser/        # unified/remark 解析与 :::slot 提取
    │       ├── highlight/     # Shiki 构建期静态代码高亮封装
    │       ├── registry/      # LayoutRegistry 与 ThemeRegistry
    │       ├── renderer/      # HTML/CSS 渲染与 Design Tokens 合并
    │       ├── assembler/     # 单文件 HTML 拼装器
    │       └── spec/          # 从 Registry 自动生成 AI 写作规范
    ├── runtime/               # 浏览器端演示控制器（独立打包为内联字符串）
    │   └── src/
    │       ├── scale.ts       # 固定画布等比缩放引擎
    │       ├── navigator.ts   # 翻页状态机、Hash 同步、快捷键、触控
    │       ├── overview.ts    # G 键全局缩略图总览视图
    │       ├── notes.ts       # N 键演讲者备注抽屉与独立备注窗同步
    │       └── styles/        # Runtime 基础舞台与转场 CSS
    ├── themes/                # 内置版式库与主题库
    │   └── src/
    │       ├── layouts/       # 8 套高频版式插件
    │       └── themes/        # 3 套视觉主题插件
    └── cli/                   # CLI 入口、资源内联与 Dev 热预览服务
        └── src/
            ├── commands/      # build / dev / themes / spec / init
            ├── assets/        # 本地图片读取、MIME 识别与 Base64/SVG 内联
            └── dev-server/    # 原生 HTTP + Chokidar + SSE 热刷新
```

---

## 4. Markdown 语法协议

语法遵循「在普通 Markdown 阅读器（VS Code / Obsidian / Typora / GitHub）中干净可读，同时对大模型稳定生成高度友好」的设计准则。

### 4.1 文档级 Frontmatter

位于 `.md` 文件顶部，使用标准 YAML：

```yaml
---
title: "2026 AI 产品架构演进"
author: "stormzhang"
theme: "minimal-light"       # 主题名或本地主题 CSS/JS 路径
aspectRatio: "16:9"          # 支持 "16:9" (1280x720) | "4:3" (1024x768)
transition: "fade"           # "none" | "fade" | "slide"
paginate: true               # 是否显示页码
footer: "md2ppt · 内部技术分享"
tokens:                      # 可选：按文档覆盖任意视觉 Token
  accent: "#2563eb"
---
```

### 4.2 分页与单页指令

- **分页符**：独占一行的 `---`。Splitter 内置词法状态机，自动忽略围栏代码块（`` ``` `` / `~~~`）、HTML 注释块和表格分隔线中的 `---`，彻底杜绝误分页。
- **单页指令**：置于每页开头的 HTML 注释语法，在普通 Markdown 预览器中完全不可见，且大模型生成准确率高：

```markdown
<!-- layout: two-cols; class: accent-bg -->
```

支持指令键：`layout`（版式名）、`class`（附加类名）、`transition`（单页覆写切页动画）、`bg`（背景色或背景图路径）。未声明 `layout` 时默认回落为 `default`。

### 4.3 命名插槽容器与演讲者备注

采用统一的围栏块语法 `:::<name>` ... `:::` 表达多栏、卡片与演讲者备注：

```markdown
---
<!-- layout: two-cols -->

## 核心架构权衡

:::left
### 自研轻量管线
- 零框架运行时包袱
- AST 结构完全可控
- 单文件体积轻巧
:::

:::right
### 重型框架封装
- 依赖复杂构建链
- 样式覆写容易冲突
- 离线打包链路冗长
:::

:::notes
这一页重点说明选择自研编译管线而非二次封装重型框架的原因。
:::
```

> 容错原则：未写任何 `:::slot` 时，正文自动归入默认插槽 `body`；若声明了特定版式但缺少必需插槽，引擎发出带行号的 `Diagnostic` 告警并安全降级渲染，绝不中断编译。

---

## 5. 核心数据契约（Slide AST 与编译接口）

### 5.1 SlideDeck AST 类型定义

```ts
export interface DeckMeta {
  title: string;
  author?: string;
  theme: string;
  aspectRatio: '16:9' | '4:3';
  transition: 'none' | 'fade' | 'slide';
  paginate: boolean;
  footer?: string;
  tokens?: Record<string, string>;
}

export interface SlideDirective {
  layout: string;
  className?: string;
  transition?: 'none' | 'fade' | 'slide';
  bg?: string;
}

export interface SlideSlot {
  name: string;        // 如 "body" | "left" | "right" | "card" | "media"
  rawMarkdown: string;
  html: string;        // Stage 3 渲染后的安全 HTML
}

export interface SlideNode {
  index: number;       // 从 0 开始
  sourceLine: number;  // 在原始 .md 中的起始行号（精准报错与预览定位）
  directive: SlideDirective;
  title?: string;      // 提取的首个标题文本（供缩略图总览与目录使用）
  slots: SlideSlot[];  // 支持同名多插槽（如 grid 版式的多个 :::card）
  notes?: string;      // 演讲者备注内容
  hasMermaid: boolean; // 是否包含 Mermaid 代码块（驱动按需内联）
}

export interface AssetRef {
  rawPath: string;
  slideIndex: number;
  kind: 'image' | 'background';
}

export interface Diagnostic {
  level: 'warning' | 'error';
  code: string;        // 如 "UNKNOWN_LAYOUT" | "MISSING_SLOT" | "ASSET_NOT_FOUND"
  message: string;
  slideIndex?: number;
  line?: number;
}

export interface SlideDeckAST {
  meta: DeckMeta;
  slides: SlideNode[];
  assets: AssetRef[];
  diagnostics: Diagnostic[];
}
```

### 5.2 同构编译入口契约

宿主（CLI 或未来的 Web 编辑器）通过注入 `AssetResolver` 回调，使 `@md2ppt/core` 彻底解耦文件系统：

```ts
export type AssetResolver = (
  rawPath: string,
) => Promise<{ dataUri: string } | null>;

export interface CompileOptions {
  theme?: string;                  // CLI --theme 参数可覆盖 Frontmatter
  layouts?: LayoutPlugin[];        // 额外注册的自定义版式
  themes?: ThemePlugin[];          // 额外注册的自定义主题
  resolveAsset?: AssetResolver;    // 由 CLI 注入本地文件读取与 Base64 转换
  runtimeBundle: { js: string; css: string };
  mermaidScript?: string;          // 仅当任意页 hasMermaid === true 时注入
  devClientScript?: string;        // 仅 dev 模式注入 SSE 客户端脚本
}

export interface CompileResult {
  html: string;
  ast: SlideDeckAST;
  diagnostics: Diagnostic[];
}
```

---

## 6. 「版式」与「主题」双轴插件化架构

### 6.1 Layout 插件契约与首期 8 套版式

每个版式通过统一接口注册，同时自带供 AI 阅读的 `aiHint` 元数据：

```ts
export interface SlotSpec {
  name: string;
  required?: boolean;
  multiple?: boolean; // 例如 grid 版式允许多个 :::card
  description: string;
}

export interface LayoutPlugin {
  name: string;
  description: string;
  aiHint: string;     // 指导 AI 何时选用该版式及推荐字数上限
  slots: SlotSpec[];
  css: string;        // 仅含结构/栅格样式，统一通过 --ppt-* 变量引用视觉属性
  render(slide: SlideNode, ctx: LayoutRenderContext): string;
}
```

首期内置 8 套高频版式：

| 版式名 | 插槽契约 | 典型使用场景 |
| --- | --- | --- |
| `cover` | `body`（自动识别 H1 主标题、H2/段落副标题与元信息） | 封面开场页 |
| `section` | `body`（章节编号 + 大标题 + 一句话引导） | 章节过渡分隔页 |
| `default` | `body`（顶部标题 + 正文/列表/表格/代码） | 常规内容与观点阐述 |
| `two-cols` | `body`（顶部标题）+ `left` + `right` | 方案对比、架构对照、双列要点 |
| `grid` | `body`（顶部标题）+ 多个 `card`（2--4 张自动等分） | 核心特性、产品矩阵、多指标卡片 |
| `quote` | `body`（居中超大金句 + 署名） | 核心洞察、金句强调、节奏停顿 |
| `image-side` | `body`（标题与说明）+ `media`（右侧或左侧配图） | 截图展示、架构图解说、图文混排 |
| `end` | `body`（致谢大标题 + 联系方式／二维码插槽） | 结尾页与 Q&A |

### 6.2 Theme 插件契约与 Design Token 体系

Theme 通过一组标准化的 CSS Custom Properties（`--ppt-*`）驱动全部 Layout 的视觉呈现：

```ts
export interface ThemeTokens {
  // 色彩系统
  'bg-canvas': string;       // 演示舞台外部底色
  'bg-slide': string;        // 幻灯片背景
  'bg-surface': string;      // 卡片/代码块表面底色
  'text-primary': string;    // 主标题与正文
  'text-secondary': string;  // 副标题与辅助说明
  'text-muted': string;      // 页脚、页码
  'accent': string;          // 品牌强调色
  'accent-soft': string;     // 柔和强调底色
  'border': string;          // 分割线与卡片边框
  // 排版与几何
  'font-display': string;    // 标题字体栈（系统字体优先，离线零阻塞）
  'font-body': string;       // 正文字体栈
  'font-mono': string;       // 代码字体栈
  'radius-sm': string;
  'radius-md': string;
  'slide-padding': string;
}

export interface ThemePlugin {
  name: string;
  description: string;
  aiHint: string;
  shikiTheme: string;        // 绑定的代码高亮主题（如 github-light / github-dark）
  tokens: ThemeTokens;
  css?: string;              // 可选精细装饰样式（如标题装饰条、柔和网格底纹）
}
```

首期内置 3 套风格差异明显的主题：

- **`minimal-light`（极简商务浅色）**：高留白、纯白底色配克制钴蓝强调色，适合产品评审、技术架构与商务汇报。
- **`cyber-dark`（暗黑科技感）**：深邃炭黑底色、高对比度青蓝强调与暗色代码高亮，适合开发者大会与技术分享。
- **`editorial-warm`（温暖杂志风）**：米白纸感底色、深墨文字、砖红／琥珀强调与衬线大标题，适合自媒体、观点表达与内容演讲。

> 外部扩展机制：支持通过 `--theme ./brand.css` 直接覆写 `--ppt-*` 变量完成企业品牌换肤，后续可扩展加载外部 JS/TS 插件包。

---

## 7. 离线单文件打包与演示运行时

### 7.1 固定逻辑画布等比缩放

所有版式均基于固定逻辑分辨率排版（`16:9` 固定为 `1280 x 720`，`4:3` 固定为 `1024 x 768`）。运行时通过 `ResizeObserver` 实时计算缩放系数：

```text
scale = Math.min(window.innerWidth / canvasWidth, window.innerHeight / canvasHeight)
```

再将 `transform: translate(-50%, -50%) scale(scale)` 应用于 `.ppt-stage`。无论在 13 寸笔记本、4K 显示器还是投影仪上，每一页的文字换行、留白与对齐都保持 **100% 像素级一致**。

### 7.2 零框架轻量 Runtime 功能清单

独立编译为单个 IIFE JS（压缩目标 `< 10KB`），全部交互能力如下：

- **翻页与跳转**：`ArrowRight` / `ArrowDown` / `Space` / `PageDown` 下一页；`ArrowLeft` / `ArrowUp` / `PageUp` 上一页；`Home` / `End` 跳首尾页；移动端左右滑动手势；URL Hash（`#3`）双向同步，刷新保持页码。
- **演示控制**：`F` 键全屏切换；底部可隐藏进度条与页码指示。
- **缩略图总览（`G` 键）**：CSS Grid 渲染全部幻灯片缩略图（直接复用缩放后的真实 DOM，无需截图），点击任意页瞬间跳转，`Esc` 退出。
- **演讲者备注（`N` 键）**：页内半透明备注抽屉，展示当前页备注、计时器与下一页标题；通过 `BroadcastChannel` 支持弹出独立备注窗，实现双屏演讲同步翻页。

### 7.3 离线资源与重型依赖按需策略

- **本地图片内联**：CLI 的 `AssetResolver` 解析相对于 `.md` 的本地图片路径（PNG / JPEG / WebP / GIF / SVG），转为 `data:<mime>;base64,...` 或内联 SVG 写入 HTML；远程 `https://` 图片默认保留原链接。
- **代码静态高亮**：构建期由 `shiki` 直接输出带内联样式的静态 HTML，浏览器运行时零 JS 开销、彻底离线。
- **Mermaid 按需内联**：普通文档完全不打入 Mermaid 负载；当 `SlideDeckAST` 检测到任意页 `hasMermaid === true` 时，CLI 将随包附带的本地精简版 `mermaid.min.js` 内联进单文件 HTML，在首屏自动渲染为矢量 SVG 并适配当前主题明暗。

---

## 8. CLI 命令设计与 Dev 热预览

### 8.1 CLI 命令集

| 命令 | 说明 |
| --- | --- |
| `md2ppt build <input.md> [-o out.html] [-t theme] [--strict]` | 编译生成完全离线单文件 HTML；`--strict` 模式遇到告警返回非零退出码（便于 CI 与 AI 自动质检） |
| `md2ppt dev <input.md> [-p 4173] [-t theme] [--open]` | 启动本地预览服务，监听 `.md`、引用图片与自定义主题变更并自动热刷新 |
| `md2ppt themes` | 列出所有内置及可用主题与版式摘要 |
| `md2ppt spec [--format md\|json] [-o file]` | 从代码注册表实时导出最新 AI 写作规范（含语法、全部版式插槽、主题与防溢出字数建议） |
| `md2ppt init [file.md]` | 生成一份涵盖核心版式的开箱示例 `.md` 模板 |

### 8.2 轻量 Dev 热预览架构

不引入 Vite 或 Webpack 作为运行时依赖，直接使用 Node 原生 `node:http` + `chokidar` + **SSE（Server-Sent Events）**：

1. 浏览器访问 `http://localhost:4173` 时，Dev Server 返回内存编译结果，并注入一段轻量 `devClientScript`。
2. `devClientScript` 建立 `/__md2ppt_events` 的 `EventSource` 长连接。
3. 文件变更触发防抖重编（50--100ms）；完成后服务端广播 `reload` 事件。
4. 浏览器保留当前 URL Hash 页码并刷新内容；若编译期出现语法错误，在页面顶部弹出清晰的诊断浮层而非白屏崩溃。

---

## 9. 关键技术选型与权衡

| 选型项 | 推荐方案 | 备选方案 | 选型理由 |
| --- | --- | --- | --- |
| Markdown 解析 | `unified` + `remark-parse` + `remark-gfm` | `markdown-it` | `remark` 原生提供标准 mdast，极易提取标题、图片资源、代码块与自定义 `:::` 容器，与自研 Slide AST 天然契合 |
| 代码高亮 | `shiki` | `highlight.js` / `prismjs` | TextMate 级精准高亮，构建期输出内联样式 HTML，无需在单文件里打包额外 CSS 主题表 |
| 包构建工具 | `tsup`（底层 `esbuild`） | `tsc` / `rollup` | 极速输出 ESM + 类型声明，且可直接将 `packages/runtime` 编成单文件 IIFE 字符串供 `core` 消费 |
| 热刷新通道 | 原生 `http` + SSE | `ws`（WebSocket） | 仅需服务端单向推送更新信号，SSE 零额外依赖且原生支持断线重连 |
| 测试框架 | `vitest` | `jest` | 原生 TypeScript + ESM 支持极佳，速度快，适合 AST 快照与边界单测 |

---

## 10. 验证策略与分阶段交付路线

### 10.1 验证体系

1. **核心单元测试（Vitest）**：覆盖 Splitter 分页边界（代码块/注释内的 `---`）、Frontmatter 容错、`:::slot` 解析、Diagnostic 告警码与 Token 覆写逻辑。
2. **构建集成测试**：编译 `examples/` 样例，断言生成的单文件 HTML 不含未解析本地图片路径、包含完整 Runtime 脚本，并在无 Mermaid 时零 Mermaid 负载。
3. **真实视觉验收**：构建包含全部 8 套版式与 3 套主题的演示文稿，通过浏览器真实渲染截图检查排版对齐、中英文混排、缩放比例与快捷键交互。

### 10.2 三阶段交付里程碑

- **阶段 1 -- 工程初始化与骨架搭建**
  - 完成 `pnpm` Monorepo、TSConfig、Vitest 配置，落盘 `README.md`、`AGENTS.md`、`ROADMAP.md` 与文档目录。
  - 验收标准：`pnpm build` 与 `pnpm test` 空壳全绿。
- **阶段 2 -- 同构核心与双轴插件体系（`@md2ppt/core` + `@md2ppt/themes` + `@md2ppt/runtime`）**
  - 实现四阶段编译管线、Shiki 高亮、8 套 Layout、3 套 Theme、AI 规范生成器与零框架演示 Runtime。
  - 验收标准：单测覆盖全部管线与边界用例，调用核心 API 可直接产出完整离线 HTML。
- **阶段 3 -- CLI 落地与视觉验收（`packages/cli`）**
  - 实现 `build`、`dev`（含 SSE 热刷新）、`themes`、`spec`、`init` 命令，接入本地图片 Base64 内联与 Mermaid 按需内联。
  - 验收标准：端到端编译 `examples/` 多套主题样例，通过真实浏览器截图完成视觉与交互验收。
