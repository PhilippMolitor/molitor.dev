<script lang="ts">
import type { Snippet } from 'svelte';

let {
  mobileNavHeight = '8.5rem',
  desktopNavHeight = '5rem',
  marginRatio = 0.1,
  children,
} = $props<{
  mobileNavHeight?: string;
  desktopNavHeight?: string;
  marginRatio?: number;
  children?: Snippet;
}>();
</script>

<style>
.safe-area {
  position: absolute;
  inset-inline: 0;
  --nav-offset: var(--mobile-nav-height);
  --remaining-height: calc(100svh - var(--nav-offset));
  --safe-margin: clamp(1rem, calc(var(--remaining-height) * var(--safe-margin-ratio)), 5rem);
  inset-block-start: var(--safe-margin);
  inset-block-end: calc(var(--nav-offset) + var(--safe-margin));
  display: flex;
  align-items: flex-end;
}

@media (min-width: 768px) {
  .safe-area {
    --nav-offset: var(--desktop-nav-height);
  }
}
</style>

<div
  class="safe-area"
  style:--mobile-nav-height={mobileNavHeight}
  style:--desktop-nav-height={desktopNavHeight}
  style:--safe-margin-ratio={marginRatio}
>
  {@render children?.()}
</div>
