<script lang="ts">
import { onMount } from 'svelte';

import { m } from '$lib/i18n/messages';
import { locales, localizeHref } from '$lib/i18n/runtime';

import '../app.css';
import { page } from '$app/state';

onMount(async () => {
  await import('$lib/utils/analytics').then(({ initAnalytics }) => initAnalytics());
});

let { children } = $props();
</script>

<svelte:head>
  <!-- TODO: add favicon
  <link rel="icon" href={favicon} />
  -->
  <title>{m.common__title()}</title>
</svelte:head>

<div class="hidden">
  {#each locales as locale (locale)}
    <a href={localizeHref(page.url.pathname, { locale })}>{locale}</a>
  {/each}
</div>

{@render children?.()}
