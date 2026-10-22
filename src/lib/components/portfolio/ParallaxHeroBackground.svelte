<script lang="ts">
import { cn } from '#lib/utils/ui.js';

interface Props {
  src: string;
  alt: string;
  factor?: number;
  maxOffset?: number;
  class?: string;
}

let { src, alt, factor = 0.2, maxOffset = 300, class: className }: Props = $props();

let scrollY = $state(0);
const parallaxOffset = $derived(Math.min(scrollY * factor, maxOffset));
</script>

<svelte:window bind:scrollY />

<div class="pointer-events-none absolute inset-0 overflow-hidden">
  <img
    {src}
    {alt}
    class={cn('h-full w-full object-cover motion-reduce:transform-none!', className)}
    style:transform={`translate3d(0, ${parallaxOffset}px, 0) scale(${factor + 1})`}
  />
</div>
