---
title: "01. 必备 AI 基础概念 -- cosmos-course 像素复刻模板"
author: "stormzhang"
theme: "cosmos-course"
aspectRatio: "16:9"
transition: "fade"
paginate: true
---

<!-- layout: cover -->

### 给普通人的 **AI 第一课**

# 01. 必备 AI 基础概念

## Agent = 模型 + Harness

-- stormzhang，程序员/产品人/创业者

:::notes
第 1 页封面：精准复刻《张哥 AI 第一课 - 01 节》封面层级、深空星环背景与 #38f9d7 -> #53c1ee 极光渐变大标题。
:::

---
<!-- layout: toc -->

## 本课目录

1. 模型、Harness 与 Agent
2. 模型相关概念
3. Agent 相关概念
4. 新手准备与工具选择
5. 给所有人的建议

---
<!-- layout: section -->

### 01

# 模型、Harness 与 Agent

---
<!-- layout: two-cols; class: def-analogy -->

## 模型负责理解和生成

:::left
### 定义

模型（Model）是**经过训练**的 AI 核心。

它能够**根据输入生成输出**。
:::

:::right
### 类比

# 学霸的超级大脑

`理解要求` → `推理` → `组织答案`
:::

:::notes
第 4 页：复刻原 PDF 第 5 页「左侧青绿亮条定义卡 + 右侧无框大字类比与流程框」。
:::

---
<!-- layout: two-cols; class: highlight-right -->

## 提示词把任务要求说清楚

:::left
### 一句派活

**“做个周报。”**
:::

:::right
### 可以直接执行的任务说明

| 维度 | 具体要求 |
| :--- | :--- |
| **材料** | 使用这三份会议纪要。 |
| **输出** | 写一页周报，分进展、风险与待确认、下周计划。 |
| **约束** | 关键结论标来源，缺信息写“待确认”。 |
| **验收** | 交给项目负责人核对。 |
:::

:::notes
第 5 页：复刻原 PDF 第 11 页「左弱对比暗卡 + 右青绿发光高亮卡 + 内嵌紧凑键值表」。
:::

---
<!-- layout: steps -->

## RAG（检索增强生成）

在公司帮助文档里查差旅报销规则。

:::step
### 提出问题

**“差旅怎么报销？”**
:::

:::step
### 找相关资料

在内部帮助文档里检索与差旅相关的规定。
:::

:::step
### 根据资料回答

给出报销要求和出处，打开原文核对。
:::

:::callout
> 拿到引用后打开原文，重点核对发布日期、条款版本与适用范围。
:::

---
<!-- layout: default -->

## Markdown 与 HTML 基础语法

Markdown 用符号标记排版，HTML 用标签描述网页结构。

| 用途 | Markdown (.md) | HTML (.html) | 显示效果 |
| :--- | :--- | :--- | :--- |
| 标题 | `# 本周进展` | `<h1>本周进展</h1>` | **本周进展** |
| 加粗 | `**已完成**` | `<strong>已完成</strong>` | **已完成** |
| 列表 | `- 整理纪要` | `<ul><li>整理纪要</li></ul>` | • 整理纪要 |
| 链接 | `[课件](index.html)` | `<a href="index.html">课件</a>` | [课件](https://example.com) |
| 引用 | `> 待确认` | `<blockquote>待确认</blockquote>` | │ 待确认 |
| 行内代码 | `` `README.md` `` | `<code>README.md</code>` | `README.md` |

---
<!-- layout: grid -->

## 新手开用前的六项准备

:::card
### 魔法上网
确认能稳定打开要用的海外 AI 服务。
:::

:::card
### WorkBuddy
安装桌面客户端，提前登录一次。
:::

:::card
### Gmail 邮箱
确认能登录并接收注册验证码。
:::

:::card
### App Store / Google Play 美区账号
确认美区账号能登录，所需应用能下载。
:::

:::card
### 电脑端微信
安装电脑客户端，提前登录。
:::

:::card
### 微信输入法
安装后切换输入法，试打一行字。
:::

---
<!-- layout: default; transition: slide -->

## 代码高亮、行内样式与任务清单

支持 **加粗**、*斜体*、~~删除线~~、`行内代码` 与 [文档链接](https://example.com)，且代码块内 `---` 不触发误分页：

```yaml
---
theme: "cosmos-course"
aspectRatio: "16:9"
---
```

```typescript
export function runAgent(goal: string, tools: string[]): string {
  return `Goal=${goal}, Tools=${tools.length}`;
}
```

- [x] 已完成：像素级复刻 `cosmos-course` 深空极光课程主题
- [ ] 待体验：把你的任意 `.md` 放入 `sources/` 一键编译

---
<!-- layout: image-side -->

## 图文并排：本地 SVG 离线内联

:::media
![md2ppt 深空极光编译管线](./assets/cosmos-pipeline.svg)
:::

### 同构四阶段编译特点

- 零外部网络依赖，单文件拷贝即播
  - 支持本地 `PNG`、`JPEG`、`WebP`、`SVG` 自动内联
  - 暗色主题与深空背景自然融合
- 代码高亮在构建期由 Shiki 静态生成

---
<!-- layout: image-side -->

## 流程图验证：Mermaid 按需暗色渲染

:::media
```mermaid
flowchart TD
    A["输入目标"] --> B["模型推理"]
    B --> C{"调用工具?"}
    C -- 是 --> D["执行工具"]
    D --> B
    C -- 否 --> E["输出验收"]
```
:::

### 按需加载与暗色适配

- 仅当文档出现 `mermaid` 代码块时才内联脚本
- 自动切换为暗色 `dark` 主题，与深空星环浑然一体

---
<!-- layout: default; class: numbered-list -->

## 从今天开始，全面用上 AI

1. **能用 AI 做的，绝不人工手动** 连下载安装也交给 Agent。让它找官方下载入口、选对版本并执行安装，需要系统授权时由你确认。
2. **派活时说清标准，交付前自己验收** 要一份表格，就提前说清需要哪些列，最后亲自打开文件、抽查关键数字。
3. **把重复任务的做法存下来** 一份周报跑通后，把任务说明、参考成品和核对项存成模板。下次换一批材料，接着用这套做法。

---
<!-- layout: quote -->

## 课程金句

> Agent 的本质不是更会聊天的对话框，而是能围绕目标持续调用工具并交付结果的系统。

-- stormzhang

---
<!-- layout: end -->

# 从一个真实任务开始

选一件这周就要做的小事。
