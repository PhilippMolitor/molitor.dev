import type { Tags } from 'exifreader';
import ExifReader from 'exifreader';

import { fetchArrayBufferThroughCorsProxies } from '$lib/icloud/cors-proxy';

import type { PhotographyItem, PhotographyMetadata } from './photography';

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

export async function enrichPhotographyItemsWithThumbnailExif(
  items: PhotographyItem[],
  fetchImpl: typeof fetch,
): Promise<PhotographyItem[]> {
  return Promise.all(
    items.map(async (item) => {
      try {
        const buf = await fetchArrayBufferThroughCorsProxies(item.image.thumbnail, fetchImpl);
        const exifPartial = parseExifFromImageBuffer(buf);
        const hasExif = Object.keys(exifPartial).length > 0;
        if (!hasExif) return item;
        return {
          ...item,
          metadata: {
            ...item.metadata,
            ...exifPartial,
          },
        };
      } catch {
        return item;
      }
    }),
  );
}
