import type { Tags } from 'exifreader';
import ExifReader from 'exifreader';

import type { PhotographyItem, PhotographyMetadata } from '#lib/photography/types.js';

export const EXIF_METADATA_TEMPLATES = {
  camera: '{Make} {Model}',
  lens: '{LensMake} {LensModel}',
} as const satisfies Partial<PhotographyMetadata>;

const EXIF_TAG_NAMES_FOR_TEMPLATES = ['Make', 'Model', 'LensMake', 'LensModel'] as const;

function tagDescription(tags: Tags, name: string): string | undefined {
  const tag = tags[name as keyof Tags];
  if (!tag || typeof tag !== 'object' || !('description' in tag)) return undefined;
  const d = (tag as { description: unknown }).description;
  if (typeof d === 'string') {
    const s = d.trim();
    return s.length > 0 ? s : undefined;
  }
  if (Array.isArray(d)) {
    const s = d
      .map((x) => String(x))
      .join(' ')
      .trim();
    return s.length > 0 ? s : undefined;
  }
  return undefined;
}

/**
 * Apply {@link EXIF_METADATA_TEMPLATES} to parsed ExifReader tags.
 */
export function metadataFromExifTags(tags: Tags): Partial<PhotographyMetadata> {
  const out: Partial<PhotographyMetadata> = {};
  for (const key of Object.keys(
    EXIF_METADATA_TEMPLATES,
  ) as (keyof typeof EXIF_METADATA_TEMPLATES)[]) {
    const template = EXIF_METADATA_TEMPLATES[key];
    const interpolated = template.replace(
      /\{(\w+)\}/g,
      (_, tagName: string) => tagDescription(tags, tagName) ?? '',
    );
    const collapsed = interpolated.replace(/\s{2,}/g, ' ').trim();
    if (collapsed) {
      out[key] = collapsed;
    }
  }
  return out;
}

export function parseExifFromImageBuffer(
  buffer: ArrayBuffer,
): Pick<PhotographyMetadata, 'camera' | 'lens'> {
  const tags = ExifReader.load(buffer, {
    includeTags: {
      exif: [...EXIF_TAG_NAMES_FOR_TEMPLATES],
    },
  });
  return metadataFromExifTags(tags);
}

const EXIF_FETCH_CONCURRENCY = 8;

/** Server-side thumbnail fetch. iCloud CDN URLs are not readable from the browser. */
export async function fetchPhotographyThumbnailExif(
  item: PhotographyItem,
  fetchImpl: typeof fetch,
): Promise<Partial<PhotographyMetadata>> {
  try {
    const response = await fetchImpl(item.image.thumbnail);
    if (!response.ok) return {};
    const buf = await response.arrayBuffer();
    return parseExifFromImageBuffer(buf);
  } catch {
    return {};
  }
}

export async function enrichPhotographyItemsWithThumbnailExif(
  items: PhotographyItem[],
  fetchImpl: typeof fetch,
): Promise<PhotographyItem[]> {
  const enriched = new Array<PhotographyItem>(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    for (;;) {
      const index = nextIndex++;
      if (index >= items.length) return;

      const item = items[index];
      const exifPartial = await fetchPhotographyThumbnailExif(item, fetchImpl);
      if (Object.keys(exifPartial).length === 0) {
        enriched[index] = item;
        continue;
      }

      enriched[index] = {
        ...item,
        metadata: {
          ...item.metadata,
          ...exifPartial,
        },
      };
    }
  }

  const workers = Math.min(EXIF_FETCH_CONCURRENCY, items.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return enriched;
}
