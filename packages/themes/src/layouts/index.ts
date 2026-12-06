import type { LayoutPlugin } from '@md2ppt/core';
import { BASE_TYPOGRAPHY_AND_LAYOUT_CSS } from './base.css.js';

export const coverLayout: LayoutPlugin = {
  name: 'cover',
  description: '封面页：用于开场主标题、副标题与作者/日期元信息。',
  aiHint: '仅放 1 个 H1 主标题、1 个 H2 副标题和 1 行元信息，禁止放列表或代码块。',
  slots: [{ name: 'body', required: true, description: '封面主内容' }],
  css: BASE_TYPOGRAPHY_AND_LAYOUT_CSS,
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    return `<div class="ppt-cover-wrap"><div class="ppt-cover-accent-bar"></div>${body}</div>`;
  },
};

export const sectionLayout: LayoutPlugin = {
  name: 'section',
  description: '章节过渡页：用于大章节切换与节奏停顿。',
  aiHint: '建议 1 个 H2 章节标题 + 1 句简短引导语。',
  slots: [{ name: 'body', required: true, description: '章节标题与说明' }],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    return `<div class="ppt-section-wrap"><div class="ppt-cover-accent-bar"></div>${body}</div>`;
  },
};

export const defaultLayout: LayoutPlugin = {
  name: 'default',
  description: '常规内容页：顶部标题搭配要点列表、表格、引用或代码块。',
  aiHint: '适合单一主题展开，列表不超过 5 条，代码块不超过 15 行。',
  slots: [{ name: 'body', required: true, description: '常规主体内容' }],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    return `<div class="ppt-default-wrap">${body}</div>`;
  },
};

export const twoColsLayout: LayoutPlugin = {
  name: 'two-cols',
  description: '左右双栏对照页：顶部主标题 + 左右等宽对比栏 + 可选底部总结。',
  aiHint: '适合方案对比、定义与类比或并列模块，需提供 :::left 与 :::right 插槽，可选 :::callout 底部总结。',
  slots: [
    { name: 'body', required: false, description: '顶部跨栏标题与引导语' },
    { name: 'left', required: true, description: '左栏内容' },
    { name: 'right', required: true, description: '右栏内容' },
    { name: 'callout', required: false, description: '底部跨栏提示或总结' },
  ],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    const left = ctx.getSlot('left')?.html ?? '';
    const right = ctx.getSlot('right')?.html ?? '';
    const callout = ctx.getSlot('callout')?.html ?? '';
    return `<div class="ppt-two-cols-wrap">
  ${body}
  <div class="ppt-two-cols-grid">
    <div class="ppt-col-box ppt-col-left">${left}</div>
    <div class="ppt-col-box ppt-col-right">${right}</div>
  </div>
  ${callout ? `<div class="ppt-two-cols-callout">${callout}</div>` : ''}
</div>`;
  },
};

export const gridLayout: LayoutPlugin = {
  name: 'grid',
  description: '多卡片网格页：顶部标题 + 2 至 6 张等分卡片。',
  aiHint: '适合核心特性、工具矩阵或准备工作清单，使用多个 :::card 插槽（支持 2--6 张）。',
  slots: [
    { name: 'body', required: false, description: '顶部标题' },
    {
      name: 'card',
      required: true,
      multiple: true,
      description: '网格卡片（建议 2--6 个）',
    },
    { name: 'callout', required: false, description: '底部提示说明' },
  ],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    const cards = ctx.getSlots('card');
    const callout = ctx.getSlot('callout')?.html ?? '';
    const count = Math.min(6, Math.max(1, cards.length));
    const cardsHtml = cards
      .map((card) => `<div class="ppt-card">${card.html}</div>`)
      .join('\n');
    return `<div class="ppt-grid-wrap">
  ${body}
  <div class="ppt-cards-grid" data-count="${count}">
    ${cardsHtml}
  </div>
  ${callout ? `<div class="ppt-grid-callout">${callout}</div>` : ''}
</div>`;
  },
};

export const tocLayout: LayoutPlugin = {
  name: 'toc',
  description: '目录导航页：左侧大标题 + 右侧带等宽编号与水平分割线的目录清单。',
  aiHint: '正文放 1 个 H2 目录标题，紧跟有序或无序列表（3--6 项）即可自动生成编号分割线目录。',
  slots: [{ name: 'body', required: true, description: '目录标题与列表' }],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    const headingMatch = /^(<h[1-2]>[\s\S]*?<\/h[1-2]>)([\s\S]*)$/i.exec(
      body.trim(),
    );
    const titleHtml = headingMatch?.[1] ?? '';
    const listHtml = headingMatch?.[2] ?? body;
    return `<div class="ppt-toc-grid">
  <div class="ppt-toc-title">${titleHtml}</div>
  <div class="ppt-toc-list">${listHtml}</div>
</div>`;
  },
};

export const stepsLayout: LayoutPlugin = {
  name: 'steps',
  description: '三步流程页：顶部标题 + 2 至 4 列带顶线与箭头的横向步骤流 + 可选底部总结。',
  aiHint: '适合 RAG 流程、任务步骤或演进路径，使用多个 :::step 插槽，可选 :::callout 底部提示。',
  slots: [
    { name: 'body', required: false, description: '顶部标题与副标题' },
    { name: 'step', required: true, multiple: true, description: '流程步骤列（建议 3 个）' },
    { name: 'callout', required: false, description: '底部竖线总结提示' },
  ],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    const steps = ctx.getSlots('step');
    const callout = ctx.getSlot('callout')?.html ?? '';
    const stepsHtml = steps
      .map(
        (step, idx) =>
          `${idx > 0 ? '<div class="ppt-step-arrow">→</div>' : ''}<div class="ppt-step-item">${step.html}</div>`,
      )
      .join('\n');
    return `<div class="ppt-steps-wrap">
  ${body}
  <div class="ppt-steps-row">${stepsHtml}</div>
  ${callout ? `<div class="ppt-steps-callout">${callout}</div>` : ''}
</div>`;
  },
};

export const quoteLayout: LayoutPlugin = {
  name: 'quote',
  description: '金句与核心洞察页：大留白居中引用与署名。',
  aiHint: '使用 > 引用语法写 1--2 句核心金句，并附简短署名。',
  slots: [{ name: 'body', required: true, description: '金句内容' }],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    return `<div class="ppt-quote-wrap"><div class="ppt-quote-mark">“</div>${body}</div>`;
  },
};

export const imageSideLayout: LayoutPlugin = {
  name: 'image-side',
  description: '图文并排页：左侧解说文案 + 右侧图片或 Mermaid 图表。',
  aiHint: '正文写 3--4 条核心解说，:::media 插槽放一张图片或一个 Mermaid 图表。',
  slots: [
    { name: 'body', required: true, description: '标题与解说文案' },
    { name: 'media', required: true, description: '右侧图片或 Mermaid 图表' },
  ],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    const media = ctx.getSlot('media')?.html ?? '';
    // Keep top h2 spanning full width if present
    const h2Match = /^(<h2>[\s\S]*?<\/h2>)([\s\S]*)$/i.exec(body.trim());
    const topHeading = h2Match?.[1] ?? '';
    const textBody = h2Match?.[2] ?? body;
    return `<div class="ppt-image-side-wrap">
  ${topHeading}
  <div class="ppt-image-side-grid">
    <div class="ppt-image-side-text">${textBody}</div>
    <div class="ppt-image-side-media">${media}</div>
  </div>
</div>`;
  },
};

export const endLayout: LayoutPlugin = {
  name: 'end',
  description: '结尾致谢页：居中大标题与行动号召。',
  aiHint: '放 1 个 H1 致谢语和简短联系方式或命令提示。',
  slots: [{ name: 'body', required: true, description: '结尾内容' }],
  css: '',
  render: (_slide, ctx) => {
    const body = ctx.getSlot('body')?.html ?? '';
    return `<div class="ppt-end-wrap">${body}</div>`;
  },
};

export const builtinLayouts: LayoutPlugin[] = [
  coverLayout,
  tocLayout,
  sectionLayout,
  defaultLayout,
  twoColsLayout,
  stepsLayout,
  gridLayout,
  quoteLayout,
  imageSideLayout,
  endLayout,
];
