import type { IcloudAlbumResult } from './pipeline';
import { fetchIcloudAlbum } from './pipeline';

/** Plain fields, or `get albumId()` when the id comes from reactive props. */
export type UseIcloudAlbumOptions = {
  fetchImpl: typeof fetch;
  streamCtag?: string | null;
} & ({ albumId: string } | { get albumId(): string });

export type UseIcloudAlbumReturn = {
  loading: boolean;
  error: unknown;
  data: IcloudAlbumResult | null;
  refresh: () => Promise<void>;
};

/** Loads an iCloud shared album with loading / error / data state. */
export function useIcloudAlbum(options: UseIcloudAlbumOptions): UseIcloudAlbumReturn {
  const { fetchImpl } = options;

  let loading = $state(true);
  let error = $state<unknown>(null);
  let data = $state.raw<IcloudAlbumResult | null>(null);

  async function refresh(): Promise<void> {
    loading = true;
    error = null;
    try {
      data = await fetchIcloudAlbum(fetchImpl, options.albumId, options.streamCtag ?? null);
    } catch (e) {
      error = e;
      data = null;
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    void [options.albumId, options.streamCtag];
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
