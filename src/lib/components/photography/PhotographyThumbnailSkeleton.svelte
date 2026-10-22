<script lang="ts">
import { cn } from '#lib/utils/ui.js';
import Loader2Icon from '@lucide/svelte/icons/loader-2';

let {
  aspectClass,
  class: className,
}: {
  aspectClass: string;
  class?: string;
} = $props();
</script>

<article
  class={cn(
    'mb-(--masonry-gap) break-inside-avoid overflow-hidden rounded-xl last:mb-0',
    className,
  )}
>
  <div
    class={cn(
      'relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-linear-to-br from-muted to-muted/55 shadow-inner dark:border-border/50 dark:from-muted/70 dark:to-muted/45',
      aspectClass,
    )}
    aria-hidden="true"
  >
    <div
      class="pointer-events-none absolute inset-0 bg-linear-to-br from-transparent via-foreground/4 to-transparent motion-safe:animate-pulse dark:via-foreground/3"
      aria-hidden="true"
    ></div>

    <div class="relative z-10 flex items-center justify-center p-6">
      <Loader2Icon
        class="size-9 shrink-0 text-foreground/50 motion-safe:animate-spin motion-reduce:animate-none dark:text-foreground/40"
        stroke-width={1.75}
        aria-hidden="true"
      />
    </div>
  </div>
</article>
