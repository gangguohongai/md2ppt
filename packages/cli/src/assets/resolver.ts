import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { AssetResolver } from '@md2ppt/core';

const require = createRequire(import.meta.url);

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

export function createFileAssetResolver(baseDir: string): AssetResolver {
  const resolvedBase = path.resolve(baseDir);

  return async (rawPath: string) => {
    const cleanPath = rawPath.split('?')[0]?.split('#')[0] ?? rawPath;
    const targetPath = path.resolve(resolvedBase, cleanPath);

    // Basic path traversal guard within workspace root or baseDir
    const rel = path.relative(resolvedBase, targetPath);
    if (rel.startsWith('..') && path.isAbsolute(cleanPath)) {
      return null;
    }

    const ext = path.extname(targetPath).toLowerCase();
    const mime = MIME_MAP[ext];
    if (!mime) return null;

    try {
      const buf = await readFile(targetPath);
      const b64 = buf.toString('base64');
      return { dataUri: `data:${mime};base64,${b64}` };
    } catch {
      return null;
    }
  };
}

export async function loadRuntimeBundle(): Promise<{
  js: string;
  css: string;
}> {
  const jsPath = require.resolve('@md2ppt/runtime');
  const cssPath = require.resolve('@md2ppt/runtime/runtime.css');
  const [js, css] = await Promise.all([
    readFile(jsPath, 'utf8'),
    readFile(cssPath, 'utf8'),
  ]);
  return { js, css };
}

export async function loadMermaidScriptIfNeeded(
  markdown: string,
): Promise<string | undefined> {
  if (!/```mermaid\b/i.test(markdown)) {
    return undefined;
  }
  try {
    const mermaidPath = require.resolve('mermaid/dist/mermaid.min.js');
    return await readFile(mermaidPath, 'utf8');
  } catch {
    return undefined;
  }
}
