<script lang="ts">
import { cn } from '$lib/utils/ui';
import ApertureIcon from '@lucide/svelte/icons/aperture';
import CalendarIcon from '@lucide/svelte/icons/calendar';
import CameraIcon from '@lucide/svelte/icons/camera';
import CopyrightIcon from '@lucide/svelte/icons/copyright';
import MapPinIcon from '@lucide/svelte/icons/map-pin';

import { m } from '$lib/i18n/messages';

import type { LucideIcon } from '@lucide/svelte';

import { formatDate, type PhotographyItem } from '$lib/components/photography/photography';
import PhotographyLightbox from '$lib/components/photography/PhotographyLightbox.svelte';

type SortOrder = 'date-desc' | 'date-asc' | 'none';

let {
  items = [],
  columns = 4,
  padding = '0.75rem',
  sortBy = 'date-desc' as SortOrder,
  loading = false,
  skeletonCount = 12,
} = $props<{
  items?: PhotographyItem[];
  columns?: number;
  padding?: string | number;
  sortBy?: SortOrder;
  /** When true, show aspect-ratio skeletons instead of items (for initial load). */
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

/** Landscape 3:2 vs portrait 2:3, scrambled per index; ~25% portrait (stable for SSR/hydration). */
function skeletonAspectClass(i: number) {
  const portrait = ((i * 2654435761 + 31) >>> 0) % 4 === 0;
  return portrait ? 'aspect-[2/3]' : 'aspect-[3/2]';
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

/** Thumbnail decode/load — fade in without a hard pop (cached images handled in @attach). */
let thumbnailRevealed = $state<Record<string, boolean>>({});

function revealThumbnail(id: string) {
  if (thumbnailRevealed[id]) return;
  thumbnailRevealed = { ...thumbnailRevealed, [id]: true };
}

function openLightbox(item: PhotographyItem) {
  lightboxItem = item;
}

function onTriggerKeydown(e: KeyboardEvent, item: PhotographyItem) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openLightbox(item);
  }
}
</script>

{#snippet metaRow(Icon: LucideIcon, labelText: string, value: string)}
  <div class="flex items-center gap-1.5">
    <dt class="m-0 flex shrink-0 items-center gap-1 opacity-75">
      <Icon class="size-3.5" />
      {labelText}
    </dt>
    <dd class="m-0">{value}</dd>
  </div>
{/snippet}

<div
  class="columns-1 gap-x-(--masonry-gap) sm:[column-count:min(2,var(--masonry-columns))] lg:[column-count:var(--masonry-columns)]"
  style:--masonry-columns={columns}
  style:--masonry-gap={resolvedPadding}
  aria-busy={loading}
  aria-label={loading ? m.photography__loading() : undefined}
>
  {#if loading}
    {#each skeletonAspectClasses as aspectClass, i (i)}
      <article class="mb-(--masonry-gap) break-inside-avoid overflow-hidden rounded-xl last:mb-0">
        <div
          class={cn(
            'w-full animate-pulse rounded-xl bg-linear-to-br from-muted/50 to-muted/20 dark:from-muted/30 dark:to-muted/10',
            aspectClass,
          )}
          aria-hidden="true"
        ></div>
      </article>
    {/each}
  {:else}
    {#each sortedItems as item (item.id)}
      {@const meta = item.metadata}

      <article
        class="group relative mb-(--masonry-gap) break-inside-avoid overflow-hidden rounded-xl last:mb-0"
      >
        <div
          class="relative m-0 block min-h-32 w-full cursor-zoom-in rounded-inherit border-0 bg-muted/25 p-0 text-left font-inherit text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-muted/15"
          role="button"
          tabindex="0"
          onclick={() => openLightbox(item)}
          onkeydown={(e) => onTriggerKeydown(e, item)}
        >
          <img
            class={cn(
              'block h-auto w-full transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.02] group-focus-within:scale-[1.02]',
              thumbnailRevealed[item.id] ? 'opacity-100' : 'opacity-0',
            )}
            src={item.image.thumbnail}
            alt={item.title}
            title={item.title}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            loading="lazy"
            decoding="async"
            onload={() => revealThumbnail(item.id)}
            {@attach (node) => {
              const el = node as HTMLImageElement;
              if (el.complete && el.naturalWidth > 0) {
                queueMicrotask(() => revealThumbnail(item.id));
              }
            }}
          />
          <div
            class="pointer-events-none absolute inset-0 flex flex-col justify-end gap-2 bg-linear-to-t from-black/80 to-transparent p-3.5 text-white opacity-0 transition-opacity duration-200 ease-out group-hover:opacity-100 group-focus-within:opacity-100"
          >
            <p class="m-0 text-3xl font-semibold tracking-tight text-white/95">{item.title}</p>

            <dl class="m-0 grid gap-1 text-xs">
              {#if meta?.camera}
                {@render metaRow(CameraIcon, m.photography__meta_camera(), meta.camera)}
              {/if}
              {#if meta?.lens}
                {@render metaRow(ApertureIcon, m.photography__meta_lens(), meta.lens)}
              {/if}
              {#if meta?.location}
                {@render metaRow(MapPinIcon, m.photography__meta_location(), meta.location)}
              {/if}
              {#if meta?.date}
                {@render metaRow(CalendarIcon, m.photography__meta_date(), formatDate(meta.date))}
              {/if}
              {@render metaRow(
                CopyrightIcon,
                m.photography__meta_license(),
                m.photography__license_cc_by_nc_nd(),
              )}
            </dl>
          </div>
        </div>
      </article>
    {/each}
  {/if}
</div>

{#if !loading}
  <PhotographyLightbox bind:item={lightboxItem} items={sortedItems} />
{/if}
