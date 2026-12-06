import type { CompileOptions, SlideDeckAST, ThemePlugin } from '../ast/types.js';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeScriptContent(script: string): string {
  return script.replace(/<\/script>/gi, '<\\/script>');
}

export function assembleSingleFileHtml(params: {
  ast: SlideDeckAST;
  slidesHtml: string;
  themeCss: string;
  theme: ThemePlugin;
  options: CompileOptions;
}): string {
  const { ast, slidesHtml, themeCss, theme, options } = params;
  const width = ast.meta.aspectRatio === '4:3' ? 1024 : 1280;
  const height = ast.meta.aspectRatio === '4:3' ? 768 : 720;
  const hasMermaid = ast.slides.some((s) => s.hasMermaid);

  const mermaidSection =
    hasMermaid && options.mermaidScript
      ? `<script>${escapeScriptContent(options.mermaidScript)}</script>
<script>
if (window.mermaid) {
  window.mermaid.initialize({
    startOnLoad: true,
    securityLevel: 'loose',
    theme: '${theme.mermaidTheme ?? 'neutral'}',
    flowchart: { htmlLabels: false, useMaxWidth: true, padding: 18 }
  });
}
</script>`
      : '';

  const devSection = options.devClientScript
    ? `<script>${escapeScriptContent(options.devClientScript)}</script>`
    : '';

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(ast.meta.title)}</title>
  <style>
${options.runtimeBundle.css}
${themeCss}
  </style>
</head>
<body>
  <div id="ppt-root" data-width="${width}" data-height="${height}" data-total="${ast.slides.length}">
    <div id="ppt-stage" class="ppt-stage" style="width: ${width}px; height: ${height}px;">
${slidesHtml}
    </div>
    <div id="ppt-progress" class="ppt-progress"><div id="ppt-progress-bar" class="ppt-progress-bar"></div></div>
    <div id="ppt-hud" class="ppt-hud" aria-live="polite">
      <button id="ppt-prev-btn" class="ppt-hud-btn" title="上一页 (←)">‹</button>
      <span id="ppt-counter" class="ppt-hud-counter">1 / ${ast.slides.length}</span>
      <button id="ppt-next-btn" class="ppt-hud-btn" title="下一页 (→)">›</button>
      <button id="ppt-overview-btn" class="ppt-hud-btn" title="缩略图总览 (G)">⊞</button>
      <button id="ppt-notes-btn" class="ppt-hud-btn" title="演讲者备注 (N)">✎</button>
      <button id="ppt-fullscreen-btn" class="ppt-hud-btn" title="全屏 (F)">⛶</button>
    </div>
    <aside id="ppt-notes-drawer" class="ppt-notes-drawer" hidden>
      <div class="ppt-notes-header">
        <strong>演讲者备注</strong>
        <button id="ppt-notes-close" class="ppt-hud-btn">✕</button>
      </div>
      <div id="ppt-notes-content" class="ppt-notes-content"></div>
    </aside>
    <div id="ppt-overview" class="ppt-overview" hidden>
      <div class="ppt-overview-header">
        <span>幻灯片总览（点击跳转 · Esc 退出）</span>
      </div>
      <div id="ppt-overview-grid" class="ppt-overview-grid"></div>
    </div>
  </div>
  <script>${escapeScriptContent(options.runtimeBundle.js)}</script>
  ${mermaidSection}
  ${devSection}
</body>
</html>`;
}
