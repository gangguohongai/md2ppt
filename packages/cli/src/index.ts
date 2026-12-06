#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generateSpecMarkdown } from '@md2ppt/core';
import { builtinLayouts, builtinThemes } from '@md2ppt/themes';
import { runBuildCommand } from './commands/build.js';
import { runDevCommand } from './commands/dev.js';

function printHelp(): void {
  console.log(`md2ppt - Deterministic Markdown-to-HTML PPT Compiler

Usage:
  md2ppt build <input.md> [-o out.html] [-t theme] [--strict]
  md2ppt dev <input.md> [-p 4173] [-t theme] [--open]
  md2ppt themes
  md2ppt spec [--format md|json] [-o file]
  md2ppt init [file.md]
`);
}

function getFlagValue(args: string[], names: string[]): string | undefined {
  for (let i = 0; i < args.length; i++) {
    if (names.includes(args[i]!) && args[i + 1]) {
      return args[i + 1];
    }
  }
  return undefined;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  if (cmd === 'build') {
    const input = args[1];
    if (!input) {
      console.error('Error: missing <input.md>');
      process.exitCode = 1;
      return;
    }
    const output = getFlagValue(args, ['-o', '--output']);
    const theme = getFlagValue(args, ['-t', '--theme']);
    const strict = args.includes('--strict');
    process.exitCode = await runBuildCommand(input, { output, theme, strict });
    return;
  }

  if (cmd === 'dev') {
    const input = args[1];
    if (!input) {
      console.error('Error: missing <input.md>');
      process.exitCode = 1;
      return;
    }
    const portStr = getFlagValue(args, ['-p', '--port']);
    const port = portStr ? Number.parseInt(portStr, 10) : 4173;
    const theme = getFlagValue(args, ['-t', '--theme']);
    const open = args.includes('--open');
    await runDevCommand(input, { port, theme, open });
    return;
  }

  if (cmd === 'themes') {
    console.log('Themes:');
    for (const t of builtinThemes) {
      console.log(`  - ${t.name}: ${t.description}`);
    }
    console.log('\nLayouts:');
    for (const l of builtinLayouts) {
      console.log(`  - ${l.name}: ${l.description}`);
    }
    return;
  }

  if (cmd === 'spec') {
    const format = getFlagValue(args, ['--format']) ?? 'md';
    const out = getFlagValue(args, ['-o', '--output']);
    const content =
      format === 'json'
        ? JSON.stringify(
            {
              layouts: builtinLayouts.map((l) => ({
                name: l.name,
                description: l.description,
                aiHint: l.aiHint,
                slots: l.slots,
              })),
              themes: builtinThemes.map((t) => ({
                name: t.name,
                description: t.description,
                aiHint: t.aiHint,
                shikiTheme: t.shikiTheme,
              })),
            },
            null,
            2,
          )
        : generateSpecMarkdown(builtinLayouts, builtinThemes);

    if (out) {
      await writeFile(path.resolve(out), content, 'utf8');
      console.log(`Spec written to ${path.resolve(out)}`);
    } else {
      console.log(content);
    }
    return;
  }

  if (cmd === 'init') {
    const target = path.resolve(args[1] ?? 'slides.md');
    const starter = `---
title: "新建演示文稿"
author: "Author"
theme: "minimal-light"
aspectRatio: "16:9"
transition: "fade"
paginate: true
---

<!-- layout: cover -->

# 演示主标题

## 一句话核心副标题

---
<!-- layout: default -->

## 核心要点

- 第一条要点：保持简明扼要
- 第二条要点：单页只传达一个观点
`;
    await writeFile(target, starter, 'utf8');
    console.log(`Created starter deck at ${target}`);
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
