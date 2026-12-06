import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compileMarkdown } from '@md2ppt/core';
import { builtinLayouts, builtinThemes } from '@md2ppt/themes';
import {
  createFileAssetResolver,
  loadMermaidScriptIfNeeded,
  loadRuntimeBundle,
} from '../assets/resolver.js';

export interface BuildCommandOptions {
  output?: string;
  theme?: string;
  strict?: boolean;
}

export async function compileFileFromDisk(
  inputPath: string,
  options: { theme?: string; devClientScript?: string } = {},
) {
  const absInput = path.resolve(inputPath);
  const inputDir = path.dirname(absInput);
  const markdown = await readFile(absInput, 'utf8');

  let themeName = options.theme;
  let customThemeCss: string | undefined;

  if (options.theme && options.theme.endsWith('.css')) {
    const cssPath = path.resolve(options.theme);
    customThemeCss = await readFile(cssPath, 'utf8');
    themeName = undefined;
  }

  const [runtimeBundle, mermaidScript] = await Promise.all([
    loadRuntimeBundle(),
    loadMermaidScriptIfNeeded(markdown),
  ]);

  return compileMarkdown(markdown, {
    theme: themeName,
    customThemeCss,
    layouts: builtinLayouts,
    themes: builtinThemes,
    resolveAsset: createFileAssetResolver(inputDir),
    runtimeBundle,
    mermaidScript,
    devClientScript: options.devClientScript,
  });
}

export async function runBuildCommand(
  inputPath: string,
  options: BuildCommandOptions,
): Promise<number> {
  const absInput = path.resolve(inputPath);
  const defaultOut = path.join(
    path.dirname(absInput),
    `${path.basename(absInput, path.extname(absInput))}.html`,
  );
  const absOutput = path.resolve(options.output ?? defaultOut);

  const result = await compileFileFromDisk(absInput, {
    theme: options.theme,
  });

  await mkdir(path.dirname(absOutput), { recursive: true });
  await writeFile(absOutput, result.html, 'utf8');

  for (const diag of result.diagnostics) {
    const loc = diag.line ? ` (line ${diag.line})` : '';
    const prefix = diag.level === 'error' ? '[ERROR]' : '[WARN]';
    console.warn(`${prefix} ${diag.code}${loc}: ${diag.message}`);
  }

  console.log(
    `Built ${result.ast.slides.length} slides -> ${absOutput} (theme: ${result.ast.meta.theme})`,
  );

  if (options.strict && result.diagnostics.length > 0) {
    console.error(
      `Strict mode failed with ${result.diagnostics.length} diagnostic(s).`,
    );
    return 1;
  }

  return 0;
}
