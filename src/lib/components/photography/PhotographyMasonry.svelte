<script lang="ts">
import { fetchPhotographyThumbnailExif } from '$lib/components/photography/exif';
import PhotographyLightbox from '$lib/components/photography/PhotographyLightbox.svelte';
import PhotographyThumbnailCard from '$lib/components/photography/PhotographyThumbnailCard.svelte';
import PhotographyThumbnailSkeleton from '$lib/components/photography/PhotographyThumbnailSkeleton.svelte';

import type { PhotographyItem, PhotographyMetadata } from '$lib/photography/types';

type SortOrder = 'date-desc' | 'date-asc' | 'none';

let {
  items = [],
  columns = 4,
  padding = '0.75rem',
  sortBy = 'date-desc' as SortOrder,
  loading = false,
  skeletonCount = 16,
} = $props<{
  items?: PhotographyItem[];
  columns?: number;
  padding?: string | number;
  sortBy?: SortOrder;
  loading?: boolean;
  skeletonCount?: number;
}>();

const sortedItems = $derived.by(() => {
  if (sortBy === 'none') return items;

  const dir = sortBy === 'date-asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const da = a.metadata?.date;
    const db = b.metadata?.date;
    if (!da && !db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return (da.getTime() - db.getTime()) * dir;
  });
});

const resolvedPadding = $derived(typeof padding === 'number' ? `${padding}px` : padding);

/** Spreads index across 32 bits before modulo so skeleton aspects look mixed but stay SSR/hydration-stable. */
const SKELETON_ASPECT_MIX = 2_654_435_761;

function skeletonAspectClass(i: number) {
  const bucket = ((i * SKELETON_ASPECT_MIX + 31) >>> 0) % 4;
  return bucket === 0 ? 'aspect-[2/3]' : 'aspect-[3/2]';
}

const skeletonAspectClasses = $derived(
  Array.from({ length: skeletonCount }, (_, i) => skeletonAspectClass(i)),
);

$effect(() => {
  if (!loading || typeof document === 'undefined') return;
  const html = document.documentElement;
  const body = document.body;
  const prevHtml = html.style.overflow;
  const prevBody = body.style.overflow;
  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  return () => {
    html.style.overflow = prevHtml;
    body.style.overflow = prevBody;
  };
});

let lightboxItem = $state<PhotographyItem | null>(null);

function openLightbox(item: PhotographyItem) {
  lightboxItem = item;
}

let exifByItemId = $state<Record<string, Partial<PhotographyMetadata>>>({});

const exifBatchKey = $derived.by(() => {
  if (loading) return '';
  return [...new Set(sortedItems.map((i: PhotographyItem) => i.id))].sort().join('|');
});

let exifFetchGeneration = 0;

$effect(() => {
  void exifBatchKey;
  exifByItemId = {};
  exifFetchGeneration++;

  if (loading || exifBatchKey === '') return;

  const gen = exifFetchGeneration;
  const list = sortedItems.filter((item: PhotographyItem) => {
    const m = item.metadata;
    if (m?.camera && m?.lens) return false;
    return true;
  });
  if (list.length === 0) return;

  void (async () => {
    const entries = await Promise.all(
      list.map(
        async (item: PhotographyItem) =>
          [item.id, await fetchPhotographyThumbnailExif(item, fetch)] as const,
      ),
    );
    if (gen !== exifFetchGeneration) return;
    exifByItemId = Object.fromEntries(entries);
  })();
});
</script>

<div
  class="columns-1 gap-x-(--masonry-gap) sm:[column-count:min(2,var(--masonry-columns))] lg:[column-count:var(--masonry-columns)]"
  style:--masonry-columns={columns}
  style:--masonry-gap={resolvedPadding}
  aria-busy={loading}
>
  {#if loading}
    {#each skeletonAspectClasses as aspectClass, i (i)}
      <PhotographyThumbnailSkeleton {aspectClass} />
    {/each}
  {:else}
    {#each sortedItems as item (item.id)}
      <PhotographyThumbnailCard
        {item}
        meta={{ ...item.metadata, ...(exifByItemId[item.id] ?? {}) }}
        onOpen={() => openLightbox(item)}
      />
    {/each}
  {/if}
</div>

{#if loading}
  <div
    class="pointer-events-none fixed inset-x-0 z-40 h-[min(24rem,64svh)] bg-[linear-gradient(to_top,var(--background)_0%,var(--background)_32%,transparent_86%)]"
    style:bottom="var(--portfolio-nav-height, var(--portfolio-nav-height-fallback, 8.5rem))"
    aria-hidden="true"
  ></div>
{/if}

{#if !loading}
  <PhotographyLightbox bind:item={lightboxItem} items={sortedItems} />
{/if}
