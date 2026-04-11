<script lang="ts">
import { onMount } from 'svelte';

import { cn } from '$lib/utils/ui';
import ImageOffIcon from '@lucide/svelte/icons/image-off';

import { m } from '$lib/i18n/messages';

import type { PhotographyItem } from '$lib/components/photography/photography';
import PhotographyMasonry from '$lib/components/photography/PhotographyMasonry.svelte';
import PortfolioBottomScrollInset from '$lib/components/portfolio/PortfolioBottomScrollInset.svelte';

import { ICLOUD_ALBUM_ID } from '$lib/config';
import { fetchIcloudAlbum } from '$lib/icloud/pipeline';

let items = $state<PhotographyItem[]>([]);
let loading = $state(true);
let loadFailed = $state(false);

onMount(() => {
  void (async () => {
    try {
      const data = await fetchIcloudAlbum(fetch, ICLOUD_ALBUM_ID, null);
      items = data.items;
    } catch {
      loadFailed = true;
    } finally {
      loading = false;
    }
  })();
});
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
    {#if loading}
      <p class="sr-only" role="status">{m.photography__loading()}</p>
    {/if}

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

    {#if loading || items.length > 0}
      <PhotographyMasonry {items} {loading} columns={4} padding="1rem" />
    {/if}
  </div>
</PortfolioBottomScrollInset>
