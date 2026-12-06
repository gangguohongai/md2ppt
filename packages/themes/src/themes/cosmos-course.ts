import type { ThemePlugin } from '@md2ppt/core';
import { COSMOS_COURSE_BG_DATA_URI } from './cosmos-course-bg.js';

const SANS_STACK =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Inter", system-ui, -apple-system, sans-serif';
const MONO_STACK =
  '"JetBrains Mono", "Fira Code", "Cascadia Code", Consolas, monospace';

/**
 * 深空极光课程风（Cosmos Course）
 * 像素级复刻《张哥 AI 第一课 - 01 节》视觉体系：
 * 深空午夜蓝黑星环背景 + #38f9d7 -> #53c1ee 标志极光青渐变 + 暗玻璃细框卡片 + 极简透明表 + 右下角等宽页码
 */
export const cosmosCourseTheme: ThemePlugin = {
  name: 'cosmos-course',
  description:
    '深空极光课程风（复刻《张哥 AI 第一课》）：深邃星环背景、薄荷青至天青渐变标题、暗玻璃细框卡片与极简科技排版。',
  aiHint:
    '适合 AI 课程、硬核技术科普、开发者分享与大屏暗色演讲，搭配 cover、toc、section、two-cols、steps、grid、default、image-side、quote、end 全套版式使用。',
  shikiTheme: 'github-dark',
  mermaidTheme: 'dark',
  tokens: {
    'bg-canvas': '#03030a',
    'bg-slide': '#050510',
    'bg-surface': 'rgba(10, 12, 26, 0.45)',
    'text-primary': '#e6edf3',
    'text-secondary': '#b3bfca',
    'text-muted': '#5a6072',
    accent: '#38f9d7',
    'accent-soft': 'rgba(56, 249, 215, 0.08)',
    border: 'rgba(255, 255, 255, 0.18)',
    'font-display': SANS_STACK,
    'font-body': SANS_STACK,
    'font-mono': MONO_STACK,
    'radius-sm': '6px',
    'radius-md': '10px',
    'slide-padding': '64px 64px 56px 64px',
  },
  css: `
/* 统一深空星环背景与右下角等宽纯数字页码 */
.ppt-slide {
  background: #050510 url("${COSMOS_COURSE_BG_DATA_URI}") center / cover no-repeat;
  color: var(--ppt-text-primary);
}

.ppt-slide-footer {
  display: none !important;
}

.ppt-slide::after {
  content: attr(data-page);
  position: absolute;
  right: 38px;
  bottom: 26px;
  font-family: var(--ppt-font-mono);
  font-size: 14px;
  color: #5a6072;
  line-height: 1;
  letter-spacing: 0.02em;
  pointer-events: none;
}

/* 全局排版与 Markdown 语法精细还原 */
.ppt-slide-inner h2 {
  font-size: 52px;
  font-weight: 700;
  line-height: 1.16;
  color: #38f9d7;
  margin-bottom: 18px;
  letter-spacing: -0.015em;
}

.ppt-slide-inner h2 + p {
  font-size: 24px;
  color: #b3bfca;
  margin-bottom: 28px;
}

.ppt-slide-inner h3 {
  font-size: 24px;
  font-weight: 600;
  color: #38f9d7;
  margin-bottom: 14px;
}

.ppt-slide-inner p {
  font-size: 24px;
  line-height: 1.58;
  color: #b3bfca;
}

.ppt-slide-inner strong {
  color: #e6edf3;
  font-weight: 600;
}

.ppt-slide-inner a {
  color: #38f9d7;
  border-bottom: 2px solid #38f9d7;
  padding-bottom: 1px;
}

.ppt-slide-inner ul,
.ppt-slide-inner ol {
  font-size: 23px;
  line-height: 1.65;
  color: #b3bfca;
}

.ppt-slide-inner li {
  margin-bottom: 12px;
}

.ppt-slide-inner code {
  font-family: var(--ppt-font-mono);
  font-size: 0.86em;
  padding: 3px 9px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: #e6edf3;
  border: none;
}

.ppt-slide-inner pre.shiki {
  background: rgba(8, 11, 24, 0.78) !important;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  padding: 20px 24px;
  font-size: 16px;
  line-height: 1.58;
}

/* 极简青绿竖线提示（引用块还原 Page 12 / 17 / 22 / 26 / 29） */
.ppt-slide-inner blockquote {
  margin: 18px 0 22px 0;
  padding: 2px 0 2px 16px;
  border-left: 2px solid #38f9d7;
  background: transparent;
  border-radius: 0;
}

.ppt-slide-inner blockquote:last-child {
  margin-bottom: 0;
}

.ppt-slide-inner blockquote p {
  font-size: 20px;
  line-height: 1.55;
  color: #b3bfca;
}

/* 极简透明暗色表格（还原 Page 12 / 15 / 23 / 29） */
.ppt-slide-inner table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 12px;
  font-size: 21px;
}

.ppt-slide-inner th {
  text-align: left;
  font-weight: 500;
  font-size: 20px;
  color: #38f9d7;
  background: transparent;
  padding: 14px 16px 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.18);
}

.ppt-slide-inner td {
  color: #b3bfca;
  padding: 16px 16px 16px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.18);
  vertical-align: middle;
}

.ppt-slide-inner td:first-child {
  color: #e6edf3;
  font-weight: 600;
}

/* 封面页（像素级还原 Page 1） */
.ppt-layout-cover .ppt-cover-accent-bar,
.ppt-layout-section .ppt-cover-accent-bar {
  display: none;
}

.ppt-layout-cover .ppt-slide-inner {
  justify-content: flex-start;
  align-items: flex-start;
  padding: 100px 0 0 0;
}

.ppt-layout-cover .ppt-cover-wrap {
  max-width: 1120px;
}

.ppt-layout-cover h3 {
  font-size: 40px;
  font-weight: 700;
  color: #e6edf3;
  margin-bottom: 42px;
  letter-spacing: 0.01em;
}

.ppt-layout-cover h3 strong {
  color: #38f9d7;
  font-weight: 700;
}

.ppt-layout-cover h1 {
  font-size: 92px;
  font-weight: 700;
  line-height: 1.12;
  margin-bottom: 36px;
  letter-spacing: -0.02em;
  background: linear-gradient(90deg, #38f9d7 0%, #53c1ee 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.ppt-layout-cover h2 {
  font-size: 29px;
  font-weight: 400;
  color: #b3bfca;
  margin-bottom: 72px;
}

.ppt-layout-cover p {
  font-family: var(--ppt-font-mono), var(--ppt-font-body);
  font-size: 22px;
  color: #b3bfca;
  letter-spacing: 0.01em;
}

/* 目录页（像素级还原 Page 2） */
.ppt-layout-toc .ppt-toc-grid {
  grid-template-columns: 384px 1fr;
}

.ppt-layout-toc .ppt-toc-title h2 {
  font-size: 72px;
  font-weight: 700;
  color: #38f9d7;
}

.ppt-layout-toc .ppt-toc-list li {
  padding: 20px 0;
  font-size: 34px;
  color: #e6edf3;
  gap: 30px;
  border-bottom-color: rgba(255, 255, 255, 0.18);
}

.ppt-layout-toc .ppt-toc-list ol,
.ppt-layout-toc .ppt-toc-list ul {
  border-top-color: rgba(255, 255, 255, 0.18);
}

.ppt-layout-toc .ppt-toc-list li::before {
  font-size: 26px;
  color: #38f9d7;
}

/* 章节过渡页（像素级还原 Page 3 / 8 / 20 / 24 / 31） */
.ppt-layout-section .ppt-slide-inner {
  justify-content: center;
  padding: 0;
}

.ppt-layout-section .ppt-section-wrap {
  max-width: 1120px;
}

.ppt-layout-section h3 {
  font-family: var(--ppt-font-display);
  font-size: 210px;
  font-weight: 800;
  line-height: 0.9;
  color: rgba(56, 249, 215, 0.34);
  margin: 0 0 12px 0;
  letter-spacing: -0.04em;
}

.ppt-layout-section h1,
.ppt-layout-section h2 {
  font-size: 86px;
  font-weight: 700;
  line-height: 1.15;
  margin-bottom: 18px;
  background: linear-gradient(90deg, #38f9d7 0%, #53c1ee 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

/* 双栏与定义/类比（像素级还原 Page 5 / 6 / 7 / 11 / 21 / 28） */
.ppt-two-cols-grid {
  gap: 36px;
  margin-top: 28px;
  align-items: stretch;
}

.ppt-col-box {
  background: rgba(10, 12, 26, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 10px;
  padding: 30px 34px;
}

.ppt-col-box h3 {
  border-bottom: none;
  padding-bottom: 0;
  margin-bottom: 18px;
  font-size: 24px;
  color: #38f9d7;
}

.ppt-col-left {
  border-left: 3px solid #38f9d7;
}

.ppt-slide.highlight-right .ppt-col-left {
  border-left: 1px solid rgba(255, 255, 255, 0.16);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.ppt-slide.highlight-right .ppt-col-left p {
  font-size: 42px;
  line-height: 1.3;
  color: #e6edf3;
}

.ppt-slide.highlight-right .ppt-col-right {
  border: 1px solid #38f9d7;
  background: rgba(56, 249, 215, 0.03);
  padding: 26px 32px;
}

.ppt-slide.highlight-right .ppt-col-right h3 {
  font-size: 28px;
  color: #e6edf3;
  margin-bottom: 14px;
}

.ppt-col-box table {
  margin-top: 4px;
  font-size: 20px;
}

.ppt-col-box thead {
  display: none;
}

.ppt-col-box td {
  padding: 13px 12px 13px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  color: #e6edf3;
  line-height: 1.45;
}

.ppt-col-box tr:last-child td {
  border-bottom: none;
}

.ppt-col-box td:first-child {
  white-space: nowrap;
  width: 72px;
  color: #38f9d7;
  font-weight: 600;
}

.ppt-col-box td:first-child strong {
  color: #38f9d7;
}

.ppt-slide.def-analogy .ppt-two-cols-grid {
  align-items: center;
  margin-top: 72px;
}

.ppt-slide.def-analogy .ppt-col-left {
  height: auto;
  padding: 34px 36px;
}

.ppt-slide.def-analogy .ppt-col-left p {
  font-size: 28px;
  line-height: 1.65;
}

.ppt-slide.def-analogy .ppt-col-right {
  background: transparent;
  border: none;
  padding: 12px 0 12px 18px;
  height: auto;
}

.ppt-slide.def-analogy .ppt-col-right h1,
.ppt-slide.def-analogy .ppt-col-right h2 {
  font-size: 54px;
  font-weight: 700;
  color: #e6edf3;
  margin: 0 0 28px 0;
}

.ppt-slide.def-analogy .ppt-col-right code {
  display: inline-block;
  padding: 10px 16px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.02);
  font-family: var(--ppt-font-body);
  font-size: 22px;
  color: #e6edf3;
}

.ppt-two-cols-callout {
  margin-top: auto;
  padding-top: 16px;
}

/* 三步流程页（还原 Page 17 / 18 / 26 / 27） */
.ppt-step-item h3 {
  font-size: 28px;
  font-weight: 700;
  color: #e6edf3;
  margin-bottom: 14px;
}

.ppt-step-item p {
  font-size: 22px;
  line-height: 1.6;
  color: #b3bfca;
}

/* 卡片网格（还原 Page 25 / 30 的 2x2 与 2x3 暗玻璃卡片） */
.ppt-cards-grid {
  gap: 20px;
  margin-top: 20px;
}

.ppt-card {
  background: rgba(10, 12, 26, 0.42);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  padding: 22px 26px;
}

.ppt-card h3 {
  font-size: 22px;
  color: #38f9d7;
  margin-bottom: 10px;
}

.ppt-card p {
  font-size: 19px;
  line-height: 1.55;
  color: #b3bfca;
}

.ppt-grid-callout {
  margin-top: 18px;
}

/* 编号清单页（还原 Page 32） */
.ppt-slide.numbered-list ol {
  list-style: none;
  margin: 18px 0 0 0;
  padding: 0;
  counter-reset: course-num;
}

.ppt-slide.numbered-list ol > li {
  counter-increment: course-num;
  position: relative;
  padding: 22px 0 22px 64px;
  margin: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
  font-size: 24px;
  line-height: 1.55;
  color: #b3bfca;
}

.ppt-slide.numbered-list ol > li::before {
  content: counter(course-num, decimal-leading-zero);
  position: absolute;
  left: 0;
  top: 24px;
  font-family: var(--ppt-font-mono);
  font-size: 24px;
  color: #38f9d7;
}

.ppt-slide.numbered-list ol > li > strong:first-child {
  display: block;
  font-size: 30px;
  color: #e6edf3;
  margin-bottom: 8px;
}

/* 图文并排与 Mermaid 暗色容器 */
.ppt-image-side-media {
  background: rgba(10, 12, 26, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

/* 金句页 */
.ppt-quote-wrap h2 {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.16em;
  color: #38f9d7;
  margin-bottom: 24px;
}

.ppt-quote-wrap blockquote {
  border-left: none;
  padding: 0;
  margin: 0 0 28px 0;
}

.ppt-quote-wrap blockquote p {
  font-size: 42px;
  line-height: 1.45;
  color: #e6edf3;
}

/* 居中大尾页（像素级还原 Page 33） */
.ppt-layout-end .ppt-end-wrap {
  max-width: 1080px;
}

.ppt-layout-end h1 {
  font-size: 102px;
  font-weight: 700;
  line-height: 1.15;
  margin-bottom: 28px;
  background: linear-gradient(90deg, #38f9d7 0%, #53c1ee 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.ppt-layout-end p {
  font-size: 28px;
  color: #b3bfca;
}
`,
};
