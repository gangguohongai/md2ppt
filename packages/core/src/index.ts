import type {
  CompileOptions,
  CompileResult,
  Diagnostic,
  SlideDeckAST,
  SlideNode,
} from './ast/types.js';
import { splitMarkdownSlides } from './splitter/splitSlides.js';
import { parseSlideChunk } from './parser/parseSlide.js';
import { LayoutRegistry, ThemeRegistry } from './registry/index.js';
import { buildThemeCss, renderSlidesHtml } from './renderer/renderDeck.js';
import { assembleSingleFileHtml } from './assembler/assembleHtml.js';

export * from './ast/types.js';
export { splitMarkdownSlides } from './splitter/splitSlides.js';
export { LayoutRegistry, ThemeRegistry } from './registry/index.js';
export { generateSpecMarkdown } from './spec/generateSpec.js';

export const CORE_VERSION = '0.1.0';

export async function compileMarkdown(
  markdown: string,
  options: CompileOptions,
): Promise<CompileResult> {
  const layoutRegistry = new LayoutRegistry();
  if (options.layouts) {
    layoutRegistry.registerAll(options.layouts);
  }

  const themeRegistry = new ThemeRegistry();
  if (options.themes) {
    themeRegistry.registerAll(options.themes);
  }

  // Stage 1: Split slides & parse Frontmatter
  const split = splitMarkdownSlides(markdown);
  const diagnostics: Diagnostic[] = [...split.diagnostics];

  const requestedThemeName = options.theme ?? split.meta.theme;
  const availableThemes = themeRegistry.list();
  let activeTheme = themeRegistry.get(requestedThemeName);
  if (!activeTheme) {
    if (availableThemes[0]) {
      diagnostics.push({
        level: 'warning',
        code: 'UNKNOWN_THEME',
        message: `未找到主题 "${requestedThemeName}"，已回退到 "${availableThemes[0].name}"。`,
        line: 1,
      });
      activeTheme = availableThemes[0];
    } else {
      throw new Error('No ThemePlugin registered in CompileOptions.themes');
    }
  }

  // Stage 2: Parse slides into SlideNodes
  const slides: SlideNode[] = [];
  const assets = [];
  for (const chunk of split.chunks) {
    const parsed = await parseSlideChunk(
      chunk,
      activeTheme.shikiTheme,
      options.resolveAsset,
    );
    slides.push(parsed.slide);
    assets.push(...parsed.assets);
    diagnostics.push(...parsed.diagnostics);
  }

  const ast: SlideDeckAST = {
    meta: { ...split.meta, theme: activeTheme.name },
    slides,
    assets,
    diagnostics,
  };

  // Stage 3: Render layout HTML & merge theme CSS
  const slidesHtml = renderSlidesHtml(
    slides,
    ast.meta,
    layoutRegistry,
    diagnostics,
  );
  const themeCss = buildThemeCss(
    activeTheme,
    ast.meta,
    layoutRegistry.list(),
    options.customThemeCss,
  );

  // Stage 4: Assemble single-file HTML
  const html = assembleSingleFileHtml({
    ast,
    slidesHtml,
    themeCss,
    theme: activeTheme,
    options,
  });

  return { html, ast, diagnostics };
}
