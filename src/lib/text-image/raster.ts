import sharp from 'sharp';

const FONT_SIZE = '16px';
const TEXT_COLOR = '#ffffff';
const BACKGROUND_COLOR = '#000000';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Rasterize a short string so it is not present as text in the HTML. */
export async function rasterizeText(text: string): Promise<Buffer> {
  const fontPx = 16;
  const padX = 4;
  const padY = 3;
  const charCount = [...text].length;
  const width = Math.max(Math.ceil(fontPx * 2.5), Math.ceil(charCount * fontPx * 0.58) + padX * 2);
  const height = Math.max(Math.ceil(fontPx * 1.35) + padY * 2, Math.ceil(fontPx) + 4);
  const yMid = height / 2;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${BACKGROUND_COLOR}"/>
  <text x="${padX}" y="${yMid}" dominant-baseline="middle" font-family="DejaVu Sans, sans-serif" font-size="${FONT_SIZE}" fill="${TEXT_COLOR}">${escapeXml(text)}</text>
</svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
}
