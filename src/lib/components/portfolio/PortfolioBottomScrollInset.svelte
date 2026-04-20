<script lang="ts">
import { cn } from '$lib/utils/ui';

import type { Snippet } from 'svelte';

let {
  class: className,
  heightFallback = '8.5rem',
  children,
} = $props<{
  class?: string;
  heightFallback?: string;
  children?: Snippet;
}>();
</script>

<div
  class={cn('portfolio-bottom-scroll-inset', className)}
  style:--portfolio-nav-height-fallback={heightFallback}
>
  {@render children?.()}
</div>
