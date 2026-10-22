<script lang="ts">
import { cn } from '#lib/utils/ui.js';
import ApertureIcon from '@lucide/svelte/icons/aperture';
import CalendarIcon from '@lucide/svelte/icons/calendar';
import CameraIcon from '@lucide/svelte/icons/camera';
import CopyrightIcon from '@lucide/svelte/icons/copyright';
import MapPinIcon from '@lucide/svelte/icons/map-pin';

import { m } from '#lib/i18n/messages.js';

import type { LucideIcon } from '@lucide/svelte';

import { formatPhotographyDate } from '#lib/photography/format-date.js';
import type { PhotographyItem, PhotographyMetadata } from '#lib/photography/types.js';

let {
  item,
  meta,
  onOpen,
}: {
  item: PhotographyItem;
  meta: PhotographyMetadata | undefined;
  onOpen: () => void;
} = $props();

let thumbnailRevealed = $state(false);

function revealThumbnail() {
  if (thumbnailRevealed) return;
  thumbnailRevealed = true;
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    onOpen();
  }
}
</script>

{#snippet metaRow(Icon: LucideIcon, labelText: string, value: string)}
  <div class="flex items-start gap-1.5">
    <dt class="m-0 flex shrink-0 items-center gap-1 opacity-75">
      <Icon class="size-3.5" />
      {labelText}
    </dt>
    <dd class="m-0 min-w-0">{value}</dd>
  </div>
{/snippet}

<article
  class="group relative mb-(--masonry-gap) break-inside-avoid overflow-hidden rounded-xl last:mb-0"
>
  <div
    class="relative m-0 block min-h-32 w-full cursor-zoom-in rounded-inherit border-0 bg-muted/25 p-0 text-left font-inherit text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-muted/15"
    role="button"
    tabindex="0"
    onclick={onOpen}
    onkeydown={onTriggerKeydown}
  >
    <img
      class={cn(
        'block h-auto w-full transition-[opacity,transform] duration-300 ease-out group-hover:scale-[1.02] group-focus-within:scale-[1.02]',
        thumbnailRevealed ? 'opacity-100' : 'opacity-0',
      )}
      src={item.image.thumbnail}
      alt={item.title}
      title={item.title}
      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
      loading="lazy"
      decoding="async"
      onload={revealThumbnail}
      {@attach (node) => {
        const el = node as HTMLImageElement;
        if (el.complete && el.naturalWidth > 0) {
          queueMicrotask(revealThumbnail);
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
          {@render metaRow(
            CalendarIcon,
            m.photography__meta_date(),
            formatPhotographyDate(meta.date),
          )}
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
