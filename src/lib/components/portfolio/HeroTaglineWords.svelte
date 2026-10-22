<script lang="ts">
import { cn } from '#lib/utils/ui.js';

let {
  words,
  separator = '\u00B7',
  class: className,
}: {
  words: readonly string[];
  /** Shown between words; horizontal space comes from layout gap, not spaces in this string. */
  separator?: string;
  class?: string;
} = $props();

const label = $derived(words.filter(Boolean).join(', '));
</script>

<style>
@keyframes hero-tagline-in {
  from {
    opacity: 0;
    transform: translateY(0.35rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.hero-tagline-root {
  animation: hero-tagline-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.52s both;
}
@media (prefers-reduced-motion: reduce) {
  .hero-tagline-root {
    animation: none;
    opacity: 1;
  }
}
</style>

{#if words.length > 0}
  <p
    class={cn(
      'hero-tagline-root m-0 flex max-w-2xl flex-wrap items-center',
      'gap-x-3.5 gap-y-2 md:gap-x-6',
      'text-[0.65rem] font-semibold uppercase',
      'text-white/80 drop-shadow-[0_1px_12px_rgba(0,0,0,0.35)]',
      'md:text-xs',
      className,
    )}
    aria-label={label}
  >
    {#each words as word, i (i)}
      {#if i > 0}
        <span
          class="-translate-y-[0.06em] shrink-0 select-none text-[2.4em] font-normal text-cyan-200/55 md:text-[2.8em]"
          aria-hidden="true"
        >
          {separator}
        </span>
      {/if}
      <span
        class="tracking-[0.28em] bg-linear-to-r from-white/95 to-cyan-100/90 bg-clip-text text-transparent md:tracking-[0.34em]"
      >
        {word}
      </span>
    {/each}
  </p>
{/if}
