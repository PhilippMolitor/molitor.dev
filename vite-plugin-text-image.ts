import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';

const STATIC_TEXT_IMAGES = path.join('static', 'text-images');
const COMPONENT_MARKER = 'TextImage.svelte';

/** Matches typical body text; use `fontSize="12pt"` on `<TextImage />` if you need exact 12pt. */
const DEFAULT_FONT_SIZE = '16px';
const DEFAULT_TEXT_COLOR = '#ffffff';
const DEFAULT_BACKGROUND_COLOR = '#000000';

type RasterParams = {
  text: string;
  fontSize: string;
  textColor: string;
  backgroundColor: string;
};

function hashRasterParams(p: RasterParams): string {
  const payload = JSON.stringify({
    backgroundColor: p.backgroundColor,
    fontSize: p.fontSize,
    text: p.text,
    textColor: p.textColor,
  });
  return createHash('sha256').update(payload, 'utf8').digest('hex');
}

function publicPathForHash(hash: string): string {
  return `/text-images/${hash}.png`;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Extract compile-time `text="…"` / `text={…}` (static string forms only). */
function extractText(attrs: string): string | undefined {
  const d1 = attrs.match(/\btext\s*=\s*"([^"]+)"/);
  if (d1) return d1[1];
  const d2 = attrs.match(/\btext\s*=\s*'([^']+)'/);
  if (d2) return d2[1];
  const d3 = attrs.match(/\btext\s*=\s*\{\s*`([^`]+)`\s*\}/);
  if (d3) return d3[1];
  const d4 = attrs.match(/\btext\s*=\s*\{\s*"([^"]+)"\s*\}/);
  if (d4) return d4[1];
  const d5 = attrs.match(/\btext\s*=\s*\{\s*'([^']+)'\s*\}/);
  if (d5) return d5[1];
  return undefined;
}

/** Extract `fromEnv="ENV_VAR_NAME"` (static key only). Resolved with Vite `loadEnv`. */
function extractFromEnvKey(attrs: string): string | undefined {
  const d1 = attrs.match(/\bfromEnv\s*=\s*"([^"]+)"/);
  if (d1) return d1[1];
  const d2 = attrs.match(/\bfromEnv\s*=\s*'([^']+)'/);
  if (d2) return d2[1];
  const d3 = attrs.match(/\bfromEnv\s*=\s*\{\s*"([^"]+)"\s*\}/);
  if (d3) return d3[1];
  const d4 = attrs.match(/\bfromEnv\s*=\s*\{\s*'([^']+)'\s*\}/);
  if (d4) return d4[1];
  return undefined;
}

/** Optional static string props: `fontSize`, `textColor`, `backgroundColor`. */
function extractOptionalAttr(attrs: string, prop: string): string | undefined {
  const reDouble = new RegExp(`\\b${prop}\\s*=\\s*"([^"]*)"`);
  const m1 = attrs.match(reDouble);
  if (m1 && m1[1] !== '') return m1[1];
  const reSingle = new RegExp(`\\b${prop}\\s*=\\s*'([^']*)'`);
  const m2 = attrs.match(reSingle);
  if (m2 && m2[1] !== '') return m2[1];
  const reTpl = new RegExp(`\\b${prop}\\s*=\\s*\\{\\s*\`([^\`]*)\`\\s*\\}`);
  const m3 = attrs.match(reTpl);
  if (m3 && m3[1] !== '') return m3[1];
  const reJsD = new RegExp(`\\b${prop}\\s*=\\s*\\{\\s*"([^"]*)"\\s*\\}`);
  const m4 = attrs.match(reJsD);
  if (m4 && m4[1] !== '') return m4[1];
  const reJsS = new RegExp(`\\b${prop}\\s*=\\s*\\{\\s*'([^']*)'\\s*\\}`);
  const m5 = attrs.match(reJsS);
  if (m5 && m5[1] !== '') return m5[1];
  return undefined;
}

function extractClass(attrs: string): string | undefined {
  const c = attrs.match(/\bclass\s*=\s*"([^"]*)"/);
  if (c) return c[1];
  const c2 = attrs.match(/\bclass\s*=\s*'([^']*)'/);
  if (c2) return c2[1];
  return undefined;
}

/** Matches surrounding line box; `object-contain` avoids squashing the raster. */
const DEFAULT_IMG_CLASS = 'inline-block h-[1lh] w-auto max-w-full object-contain align-middle';

function buildImgTag(src: string, className: string): string {
  const cls = className.replace(/"/g, '&quot;');
  return `<img src="${src.replace(/"/g, '&quot;')}" alt="" role="presentation" class="${cls}" />`;
}

function resolveTextForAttrs(attrs: string, mode: string, fileId: string): string | undefined {
  const envKey = extractFromEnvKey(attrs);
  const literal = extractText(attrs);
  if (envKey !== undefined && literal !== undefined) {
    throw new Error(
      `[text-image] Use only one of \`text\` or \`fromEnv\` on TextImage (${fileId})`,
    );
  }
  if (envKey !== undefined) {
    const env = loadEnv(mode, process.cwd(), '');
    const v = env[envKey]?.trim();
    if (!v) {
      throw new Error(
        `[text-image] Environment variable "${envKey}" is empty or not set (TextImage in ${fileId}). Set it in \`.env.local\` (see \`.env.example\`).`,
      );
    }
    return v;
  }
  return literal;
}

function resolveRasterParams(
  attrs: string,
  mode: string,
  fileId: string,
): RasterParams | undefined {
  const text = resolveTextForAttrs(attrs, mode, fileId);
  if (text === undefined) return undefined;
  return {
    text,
    fontSize: extractOptionalAttr(attrs, 'fontSize') ?? DEFAULT_FONT_SIZE,
    textColor: extractOptionalAttr(attrs, 'textColor') ?? DEFAULT_TEXT_COLOR,
    backgroundColor: extractOptionalAttr(attrs, 'backgroundColor') ?? DEFAULT_BACKGROUND_COLOR,
  };
}

/** Approximate font size in px for layout (pt uses CSS 96dpi convention). */
function estimateFontPx(fontSize: string): number {
  const s = fontSize.trim();
  const pt = s.match(/^([\d.]+)\s*pt$/i);
  if (pt) return parseFloat(pt[1]) * (96 / 72);
  const px = s.match(/^([\d.]+)\s*px$/i);
  if (px) return parseFloat(px[1]);
  const rem = s.match(/^([\d.]+)\s*rem$/i);
  if (rem) return parseFloat(rem[1]) * 16;
  const n = parseFloat(s);
  if (!Number.isNaN(n)) return n;
  return 12 * (96 / 72);
}

function collectAttrsFromTags(code: string): string[] {
  const attrsList: string[] = [];
  const reSelf = /<TextImage\s+([\s\S]*?)\/>/g;
  const rePaired = /<TextImage\s+([\s\S]*?)>\s*<\/TextImage>/g;
  let m: RegExpExecArray | null;
  while ((m = reSelf.exec(code)) !== null) {
    attrsList.push(m[1]);
  }
  while ((m = rePaired.exec(code)) !== null) {
    attrsList.push(m[1]);
  }
  return attrsList;
}

async function writeTextImagePng(params: RasterParams, writtenAbs: Set<string>): Promise<void> {
  const hash = hashRasterParams(params);
  const outAbs = path.join(process.cwd(), STATIC_TEXT_IMAGES, `${hash}.png`);
  if (writtenAbs.has(outAbs)) return;

  const { text, fontSize, textColor, backgroundColor } = params;
  const fontPx = estimateFontPx(fontSize);
  const padX = 4;
  const padY = 3;
  const charCount = [...text].length;
  const approxWidth = Math.max(
    Math.ceil(fontPx * 2.5),
    Math.ceil(charCount * fontPx * 0.58) + padX * 2,
  );
  /** Tight line box: ascenders + descenders + tiny padding (y is vertical center). */
  const height = Math.max(Math.ceil(fontPx * 1.35) + padY * 2, Math.ceil(fontPx) + 4);
  const yMid = height / 2;
  const escaped = escapeXml(text);

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${approxWidth}" height="${height}" viewBox="0 0 ${approxWidth} ${height}">
  <rect x="0" y="0" width="${approxWidth}" height="${height}" fill="${escapeXml(backgroundColor)}"/>
  <text x="${padX}" y="${yMid}" dominant-baseline="middle" text-anchor="start" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="${escapeXml(fontSize)}" fill="${escapeXml(textColor)}">${escaped}</text>
</svg>`;

  await mkdir(path.dirname(outAbs), { recursive: true });
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(outAbs, png);
  writtenAbs.add(outAbs);
}

export function textImage(): Plugin {
  let command: 'build' | 'serve' = 'serve';
  let mode = 'development';
  const writtenAbs = new Set<string>();

  const defaultParams: RasterParams = {
    text: '',
    fontSize: DEFAULT_FONT_SIZE,
    textColor: DEFAULT_TEXT_COLOR,
    backgroundColor: DEFAULT_BACKGROUND_COLOR,
  };

  return {
    name: 'text-image',
    enforce: 'pre',
    config(_, env) {
      command = env.command;
      mode = env.mode;
    },
    transform: {
      order: 'pre',
      async handler(code, id) {
        if (id.includes('node_modules')) return;
        if (id.startsWith('\0')) return;
        if (!id.endsWith('.svelte')) return;

        if (id.includes(COMPONENT_MARKER)) {
          await writeTextImagePng(defaultParams, writtenAbs);
          const src = publicPathForHash(hashRasterParams(defaultParams));
          return {
            code: `${buildImgTag(src, DEFAULT_IMG_CLASS)}\n`,
          };
        }

        if (!code.includes('TextImage')) return;

        const attrsList = collectAttrsFromTags(code);
        const resolved = attrsList
          .map((attrs) => resolveRasterParams(attrs, mode, id))
          .filter((p): p is RasterParams => p !== undefined);

        for (const p of resolved) {
          await writeTextImagePng(p, writtenAbs);
        }

        let out = code;

        out = out.replace(
          /^\s*import\s+TextImage\s+from\s+['"][^'"]*TextImage\.svelte['"];\s*\r?\n?/gm,
          '',
        );

        out = out.replace(/<TextImage\s+([\s\S]*?)\/>/g, (full, attrs: string) => {
          const params = resolveRasterParams(attrs, mode, id);
          if (params === undefined) return full;
          const cls = extractClass(attrs) ?? DEFAULT_IMG_CLASS;
          const src = publicPathForHash(hashRasterParams(params));
          return buildImgTag(src, cls);
        });

        out = out.replace(/<TextImage\s+([\s\S]*?)>\s*<\/TextImage>/g, (full, attrs: string) => {
          const params = resolveRasterParams(attrs, mode, id);
          if (params === undefined) return full;
          const cls = extractClass(attrs) ?? DEFAULT_IMG_CLASS;
          const src = publicPathForHash(hashRasterParams(params));
          return buildImgTag(src, cls);
        });

        if (out !== code) {
          return { code: out };
        }
      },
    },
    async closeBundle() {
      if (command !== 'build') return;
      for (const abs of writtenAbs) {
        if (!existsSync(abs)) {
          throw new Error(
            `[text-image] Expected PNG missing after build: ${path.relative(process.cwd(), abs)}`,
          );
        }
      }
    },
  };
}
