import type { PhotographyItem, PhotographyMetadata } from '$lib/photography/types';

import { fetchPhotographyThumbnailExif } from './exif';

export type UsePhotographyThumbnailExifOptions = {
  fetchImpl: typeof fetch;
  /** Return the current item (e.g. `() => item` from a lightbox). */
  getItem: () => PhotographyItem | null;
};

/**
 * Loads camera/lens EXIF from the item's thumbnail URL on demand.
 * Skips the network request when metadata already includes both camera and lens.
 */
export function usePhotographyThumbnailExif(options: UsePhotographyThumbnailExifOptions): {
  loading: boolean;
  error: unknown;
  /** Parsed EXIF fields only; merge with `item.metadata` for display. */
  exifPartial: Partial<PhotographyMetadata> | null;
  refresh: () => Promise<void>;
} {
  const { fetchImpl, getItem } = options;

  let loading = $state(false);
  let error = $state<unknown>(null);
  let exifPartial = $state.raw<Partial<PhotographyMetadata> | null>(null);

  let loadGeneration = 0;

  async function refresh(): Promise<void> {
    const item = getItem();
    if (!item) {
      exifPartial = null;
      error = null;
      loading = false;
      return;
    }

    const m = item.metadata;
    if (m?.camera && m?.lens) {
      exifPartial = {};
      error = null;
      loading = false;
      return;
    }

    const gen = ++loadGeneration;
    loading = true;
    error = null;
    exifPartial = null;

    try {
      const partial = await fetchPhotographyThumbnailExif(item, fetchImpl);
      if (gen !== loadGeneration) return;
      exifPartial = partial;
    } catch (e) {
      if (gen !== loadGeneration) return;
      error = e;
      exifPartial = null;
    } finally {
      if (gen === loadGeneration) loading = false;
    }
  }

  $effect(() => {
    void [getItem()?.id];
    refresh();
  });

  return {
    get loading() {
      return loading;
    },
    get error() {
      return error;
    },
    get exifPartial() {
      return exifPartial;
    },
    refresh,
  };
}
