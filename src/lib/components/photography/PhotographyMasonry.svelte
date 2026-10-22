<script lang="ts">
import { masonryLayout } from '#lib/components/photography/masonry.js';
import PhotographyLightbox from '#lib/components/photography/PhotographyLightbox.svelte';
import PhotographyThumbnailCard from '#lib/components/photography/PhotographyThumbnailCard.svelte';
import PhotographyThumbnailSkeleton from '#lib/components/photography/PhotographyThumbnailSkeleton.svelte';

import type { PhotographyItem, PhotographyMetadata } from '#lib/photography/types.js';

type SortOrder = 'date-desc' | 'date-asc' | 'none';

function sortKeyTime(d: PhotographyMetadata['date']): number | undefined {
  if (d == null) return undefined;
  if (d instanceof Date) {
    const t = d.getTime();
    return Number.isNaN(t) ? undefined : t;
  }
  const t = new Date(d as string | number).getTime();
  return Number.isNaN(t) ? undefined : t;
}

let {
  items = [],
  columns = 4,
  padding = '0.75rem',
  sortBy = 'date-desc',
  loading = false,
  skeletonCount = 16,
}: {
  items?: PhotographyItem[];
  columns?: number;
  padding?: string | number;
  sortBy?: SortOrder;
  loading?: boolean;
  skeletonCount?: number;
} = $props();

const sortedItems = $derived.by(() => {
  if (sortBy === 'none') return items;

  const dir = sortBy === 'date-asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const ta = sortKeyTime(a.metadata?.date);
    const tb = sortKeyTime(b.metadata?.date);
    if (ta == null && tb == null) return a.id.localeCompare(b.id);
    if (ta == null) return 1;
    if (tb == null) return -1;
    const cmp = (ta - tb) * dir;
    return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
  });
});

const resolvedPadding = $derived(typeof padding === 'number' ? `${padding}px` : padding);

const masonryLayoutKey = $derived(
  loading ? `loading:${skeletonCount}` : sortedItems.map((i: PhotographyItem) => i.id).join(','),
);

const SKELETON_ASPECT_MIX = 2_654_435_761;

function skeletonAspectClass(i: number) {
  const bucket = ((i * SKELETON_ASPECT_MIX + 31) >>> 0) % 4;
  return bucket === 0 ? 'aspect-[2/3]' : 'aspect-[3/2]';
}

const skeletonAspectClasses = $derived(
  Array.from({ length: skeletonCount }, (_, i) => skeletonAspectClass(i)),
);

let lightboxItem = $state<PhotographyItem | null>(null);

function openLightbox(item: PhotographyItem) {
  lightboxItem = item;
}
</script>

<div
  class="grid grid-flow-dense grid-cols-1 grid-rows-[masonry] items-start gap-(--masonry-gap) sm:grid-cols-2 lg:grid-cols-[repeat(var(--masonry-columns),minmax(0,1fr))] [&>article]:mb-0"
  style:--masonry-columns={columns}
  style:--masonry-gap={resolvedPadding}
  aria-busy={loading}
  use:masonryLayout={{ layoutKey: masonryLayoutKey }}
>
  {#if loading}
    {#each skeletonAspectClasses as aspectClass, i (i)}
      <PhotographyThumbnailSkeleton {aspectClass} />
    {/each}
  {:else}
    {#each sortedItems as item (item.id)}
      <PhotographyThumbnailCard {item} meta={item.metadata} onOpen={() => openLightbox(item)} />
    {/each}
  {/if}
</div>

{#if loading}
  <div
    class="pointer-events-none fixed inset-x-0 bottom-(--portfolio-nav-clearance) z-40 h-[min(24rem,64svh)] bg-[linear-gradient(to_top,var(--background)_0%,var(--background)_32%,transparent_86%)]"
    aria-hidden="true"
  ></div>
{/if}

{#if !loading}
  <PhotographyLightbox bind:item={lightboxItem} items={sortedItems} />
{/if}
