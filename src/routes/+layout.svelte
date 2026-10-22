<script lang="ts">
import { onMount } from 'svelte';

import { m } from '#lib/i18n/messages.js';

import CloudflarePage from '#lib/components/CloudflarePage.svelte';

import { PLAUSIBLE_SCRIPT_SRC } from '#lib/config.js';
import { EASTER_EGG_COOKIE_NAME, getCookie } from '#lib/terminal/easter-egg.js';

import '../app.css';

let { children } = $props();

let fsDeleted = $state(false);

function checkEasterEgg() {
  if (typeof document !== 'undefined') {
    fsDeleted = getCookie(EASTER_EGG_COOKIE_NAME) !== null;
  }
}

onMount(() => {
  checkEasterEgg();
  const interval = setInterval(checkEasterEgg, 100);
  return () => clearInterval(interval);
});
</script>

<svelte:head>
  <!-- TODO: add favicon
  <link rel="icon" href={favicon} />
  -->
  <title>{m.meta__title({ title: '' })}</title>

  {#if PLAUSIBLE_SCRIPT_SRC}
    <script async src={PLAUSIBLE_SCRIPT_SRC}></script>
    <script>
    ((window.plausible =
      window.plausible ||
      function () {
        (plausible.q = plausible.q || []).push(arguments);
      }),
      (plausible.init =
        plausible.init ||
        function (i) {
          plausible.o = i || {};
        }));
    plausible.init();
    </script>
  {/if}
</svelte:head>

{#if fsDeleted}
  <CloudflarePage />
{:else}
  {@render children?.()}
{/if}
