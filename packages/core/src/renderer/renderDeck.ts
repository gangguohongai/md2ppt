import type {
  DeckMeta,
  Diagnostic,
  LayoutPlugin,
  LayoutRenderContext,
  SlideNode,
  ThemePlugin,
} from '../ast/types.js';
import type { LayoutRegistry } from '../registry/index.js';

function escapeAttr(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildThemeCss(
  theme: ThemePlugin,
  meta: DeckMeta,
  layouts: LayoutPlugin[],
  customThemeCss?: string,
): string {
  const mergedTokens: Record<string, string> = {
    ...theme.tokens,
    ...(meta.tokens ?? {}),
  };

  const tokenDecls = Object.entries(mergedTokens)
    .map(([key, value]) => `  --ppt-${key}: ${value};`)
    .join('\n');

  const layoutCss = layouts.map((l) => l.css).join('\n\n');

  return [
    `:root {\n${tokenDecls}\n}`,
    layoutCss,
    theme.css ?? '',
    customThemeCss ?? '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

export function renderSlidesHtml(
  slides: SlideNode[],
  meta: DeckMeta,
  layoutRegistry: LayoutRegistry,
  diagnostics: Diagnostic[],
): string {
  const totalSlides = slides.length;
  const fallbackLayout = layoutRegistry.get('default');

  return slides
    .map((slide) => {
      const requestedName = slide.directive.layout;
      let layout = layoutRegistry.get(requestedName);
      if (!layout) {
        diagnostics.push({
          level: 'warning',
          code: 'UNKNOWN_LAYOUT',
          message: `第 ${slide.index + 1} 页声明了未知版式 "${requestedName}"，已回退到 "default"。`,
          slideIndex: slide.index,
          line: slide.sourceLine,
        });
        layout = fallbackLayout;
      }

      if (layout) {
        for (const spec of layout.slots) {
          if (spec.required) {
            const exists = slide.slots.some((s) => s.name === spec.name);
            if (!exists) {
              diagnostics.push({
                level: 'warning',
                code: 'MISSING_SLOT',
                message: `第 ${slide.index + 1} 页使用版式 "${layout.name}" 时缺少必需插槽 ":::${spec.name}"。`,
                slideIndex: slide.index,
                line: slide.sourceLine,
              });
            }
          }
        }
      }

      const ctx: LayoutRenderContext = {
        meta,
        totalSlides,
        getSlot: (name) => slide.slots.find((s) => s.name === name),
        getSlots: (name) => slide.slots.filter((s) => s.name === name),
      };

      const innerHtml = layout
        ? layout.render(slide, ctx)
        : slide.slots.map((s) => s.html).join('\n');

      const transition = slide.directive.transition ?? meta.transition;
      const bgStyle = slide.directive.bg
        ? ` style="background: ${escapeAttr(slide.directive.bg)}; background-size: cover; background-position: center;"`
        : '';
      const extraClass = slide.directive.className
        ? ` ${escapeAttr(slide.directive.className)}`
        : '';
      const layoutClass = `ppt-layout-${escapeAttr(layout?.name ?? 'default')}`;
      const notesAttr = slide.notes
        ? ` data-notes="${escapeAttr(slide.notes)}"`
        : '';
      const titleAttr = slide.title
        ? ` data-title="${escapeAttr(slide.title)}"`
        : '';

      const showChrome =
        layout?.name !== 'cover' &&
        layout?.name !== 'section' &&
        layout?.name !== 'end';
      const footerHtml =
        showChrome && (meta.footer || meta.paginate)
          ? `<footer class="ppt-slide-footer">
  <span class="ppt-footer-text">${meta.footer ? escapeHtml(meta.footer) : ''}</span>
  ${meta.paginate ? `<span class="ppt-footer-page">${slide.index + 1} / ${totalSlides}</span>` : ''}
</footer>`
          : '';

      return `<section class="ppt-slide ${layoutClass}${extraClass}" data-index="${slide.index}" data-page="${slide.index + 1}" data-transition="${escapeAttr(transition)}"${titleAttr}${notesAttr}${bgStyle}>
  <div class="ppt-slide-inner">
    ${innerHtml}
  </div>
  ${footerHtml}
</section>`;
    })
    .join('\n');
}
