<script lang="ts">
import type { Snippet } from 'svelte';

let {
  title,
  headingId,
  children,
}: {
  title: string;
  headingId: string;
  children: Snippet;
} = $props();
</script>

<section class="space-y-3" aria-labelledby={headingId}>
  <h2 id={headingId} class="text-xl font-semibold tracking-tight">{title}</h2>
  {@render children()}
</section>
