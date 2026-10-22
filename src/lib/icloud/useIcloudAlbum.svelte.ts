import type { PhotographyItem } from '#lib/photography/types.js';

import type { IcloudAlbumResult } from './pipeline';

function reviveAlbum(album: IcloudAlbumResult): IcloudAlbumResult {
  return {
    ...album,
    items: album.items.map((item) => reviveItem(item)),
  };
}

function reviveItem(item: PhotographyItem): PhotographyItem {
  const raw = item.metadata?.date as Date | string | undefined;
  if (raw == null || raw instanceof Date) return item;

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) {
    return { ...item, metadata: { ...item.metadata, date: undefined } };
  }

  return { ...item, metadata: { ...item.metadata, date } };
}

export type UseIcloudAlbumOptions = {
  fetchImpl: typeof fetch;
  /** Defaults to the server album endpoint. */
  url?: string;
};

export type UseIcloudAlbumReturn = {
  loading: boolean;
  error: unknown;
  data: IcloudAlbumResult | null;
  refresh: () => Promise<void>;
};

const DEFAULT_ALBUM_URL = '/api/photography/album';

/** Loads the photography album with loading / error / data state. */
export function useIcloudAlbum(options: UseIcloudAlbumOptions): UseIcloudAlbumReturn {
  const { fetchImpl, url = DEFAULT_ALBUM_URL } = options;

  let loading = $state(true);
  let error = $state<unknown>(null);
  let data = $state.raw<IcloudAlbumResult | null>(null);

  async function refresh(): Promise<void> {
    loading = true;
    error = null;
    try {
      const response = await fetchImpl(url);
      if (!response.ok) {
        throw new Error(`album HTTP ${response.status}`);
      }
      data = reviveAlbum((await response.json()) as IcloudAlbumResult);
    } catch (e) {
      error = e;
      data = null;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    void url;
    refresh();
  });

  return {
    get loading() {
      return loading;
    },
    get error() {
      return error;
    },
    get data() {
      return data;
    },
    refresh,
  };
}
