<script lang="ts">
import { cn } from '$lib/utils/ui';
import ImageOffIcon from '@lucide/svelte/icons/image-off';

import { m } from '$lib/i18n/messages';

import PhotographyMasonry from '$lib/components/photography/PhotographyMasonry.svelte';
import PortfolioBottomScrollInset from '$lib/components/portfolio/PortfolioBottomScrollInset.svelte';

import { ICLOUD_ALBUM_ID } from '$lib/config';
import { useIcloudAlbum } from '$lib/icloud/useIcloudAlbum.svelte';

const album = useIcloudAlbum({
  fetchImpl: fetch,
  albumId: ICLOUD_ALBUM_ID,
  streamCtag: null,
});

/** Read via `$derived.by` so updates from the hook’s internal `$state` stay tracked. */
const loading = $derived.by(() => album.loading);
const loadFailed = $derived.by(() => !album.loading && album.error != null);
const items = $derived.by(() => album.data?.items ?? []);
</script>

<svelte:head>
  <title>{m.meta__title({ title: m.photography__title() })}</title>
</svelte:head>

<PortfolioBottomScrollInset
  class={cn(
    loadFailed &&
      'flex min-h-[calc(100dvh-var(--portfolio-nav-height,var(--portfolio-nav-height-fallback,8.5rem)))] flex-col',
  )}
>
  <div class={cn('mx-auto w-full px-4 py-4', loadFailed && 'flex min-h-0 flex-1 flex-col')}>
    {#if loadFailed}
      <div class="flex flex-1 flex-col items-center justify-center gap-4 text-center" role="alert">
        <ImageOffIcon
          class="size-14 text-muted-foreground/35"
          stroke-width={1.25}
          aria-hidden="true"
        />
        <div class="max-w-sm space-y-2">
          <p class="text-base font-medium tracking-tight text-muted-foreground">
            {m.photography__load_failed_title()}
          </p>
          <p class="text-sm leading-relaxed text-muted-foreground/75">
            {m.photography__load_failed_description()}
          </p>
        </div>
      </div>
    {/if}

    {#if !loadFailed}
      {#if loading || items.length > 0}
        <PhotographyMasonry {items} {loading} columns={4} padding="1rem" />
      {:else}
        <p class="py-8 text-center text-sm text-muted-foreground">{m.photography__empty()}</p>
      {/if}
    {/if}
  </div>
</PortfolioBottomScrollInset>
