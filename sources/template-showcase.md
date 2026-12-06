---
title: "md2ppt 全语法与版式验证模板"
author: "stormzhang"
theme: "minimal-light"
aspectRatio: "16:9"
transition: "fade"
paginate: true
footer: "md2ppt · 全语法测试与主题验证模板"
tokens:
  accent: "#2563eb"
---

<!-- layout: cover -->

# md2ppt 全语法验证模板

## 覆盖标准 Markdown、GFM、多版式插槽、代码高亮与 Mermaid 图表

stormzhang · 2026-12

:::notes
本模板用于验证 md2ppt 的四阶段编译管线、全部 8 套版式与主题切换效果。
:::

---
<!-- layout: section -->

## 01 · 基础排版与列表能力

标准 Markdown 文本、强调、引用、嵌套列表与任务清单验证

---
<!-- layout: default -->

## 文本样式、引用与任务清单

这里测试 **加粗文本**、*斜体文本*、~~删除线~~、`行内代码` 以及 [项目仓库链接](https://example.com) 的混合排版效果。

> 好的幻灯片排版不是把 Word 文档搬上屏幕，而是让每页只传达一个清晰判断。

- 核心引擎：保持 `@md2ppt/core` 纯同构无宿主依赖
  - 嵌套列表项 A：支持多级缩进渲染
  - 嵌套列表项 B：中英文混排自动保留半角空格
- [x] 已完成：四包 Monorepo 骨架初始化
- [ ] 待验证：8 套内置版式端到端截图验收

:::notes
重点观察引用块左边框样式、嵌套列表缩进以及 GFM 任务列表复选框的渲染。
:::

---
<!-- layout: two-cols -->

## 双栏对比与有序列表

:::left
### 左侧：设计原则
1. 版式与主题双轴解耦
2. 固定逻辑画布等比缩放
3. 离线单文件零外部依赖
4. AI 写作规范单一真相源
:::

:::right
### 右侧：边界容错
1. 代码块内 `---` 不触发误分页
2. 缺失插槽输出带行号告警
3. 本地图片自动内联为 Base64
4. 未用 Mermaid 时零额外体积
:::

---
<!-- layout: grid -->

## 多卡片网格：核心能力矩阵

:::card
### 解析稳定
基于 `remark` 构建强类型 Slide AST，精准定位 `sourceLine` 行号。
:::

:::card
### 静态高亮
构建期由 Shiki 生成内联样式代码，浏览器零运行时开销。
:::

:::card
### 按需内联
仅在检测到 `hasMermaid` 时注入脚本，普通图文体积极致轻小。
:::

:::card
### 热更新预览
内置原生 HTTP 与 SSE 长连接，改稿自动刷新并保留当前页码。
:::

---
<!-- layout: default -->

## GFM 表格与对齐验证

| 模块名称 | 包名 | 核心职责 | 编译期依赖 |
| :--- | :---: | :--- | ---: |
| 同构核心 | `@md2ppt/core` | 分页、AST 解析与单文件组装 | 零宿主 API |
| 演示运行时 | `@md2ppt/runtime` | 16:9 缩放、翻页、总览与备注 | 零框架依赖 |
| 主题插件 | `@md2ppt/themes` | 8 套版式与多套视觉主题 | 仅依赖 Core |
| 命令行工具 | `md2ppt` | 文件读写、资源内联与 SSE 预览 | Node >= 20 |

:::notes
检查表头背景、单元格内边距、左/中/右三种对齐方式与等宽行内代码字体。
:::

---
<!-- layout: default; transition: slide -->

## 多语言代码高亮与分页边界测试

下方代码块刻意包含 `---` 分隔线，用于验证 Splitter 不会误分页：

```yaml
---
title: "嵌套在代码块中的 YAML 头"
theme: "cyber-dark"
---
```

```typescript
export interface CompileResult {
  html: string;
  slideCount: number;
  hasMermaid: boolean;
}

export function isReady(result: CompileResult): boolean {
  return result.slideCount > 0 && result.html.length > 0;
}
```

---
<!-- layout: image-side -->

## 图文并排：本地 SVG 资源内联

:::media
![md2ppt 编译管线示意图](./assets/pipeline-sample.svg)
:::

### 本地资源解析机制

- 支持相对路径引用 `PNG`、`JPEG`、`WebP`、`GIF` 与 `SVG`
- 构建期由 CLI 自动读取并内联进最终 HTML
- 导出后的单文件拷贝至任意离线电脑均可完整显示

---
<!-- layout: image-side -->

## 图表验证：Mermaid 流程图按需注入

:::media
```mermaid
flowchart TD
    A[Markdown 源稿] --> B[Splitter 分页]
    B --> C[Parser 生成 AST]
    C --> D{包含 Mermaid?}
    D -- 是 --> E[按需注入 Mermaid 脚本]
    D -- 否 --> F[保持零额外体积]
    E --> G[单文件 HTML]
    F --> G
```
:::

### 渲染验证要点

- 普通文档不含 Mermaid 时，产物体积不受影响
- 检测到 `hasMermaid: true` 时自动内联并自适应明暗主题

---
<!-- layout: quote -->

## 核心理念

> 确定性的编译器负责把结构变成美感，作者与 AI 只需专注表达本身。

-- md2ppt 设计备忘录

---
<!-- layout: end -->

# 谢谢观看 · Q & A

欢迎修改 `theme` 参数测试不同视觉风格，或将你的 `.md` 放入 `sources/` 目录开始制作！

`md2ppt build sources/template-showcase.md --strict`
