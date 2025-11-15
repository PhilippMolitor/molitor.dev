<script lang="ts">
import { PLAUSIBLE_SCRIPT_SRC } from '$lib/config';
import { m } from '$lib/i18n/messages';

import '../app.css';

let { children } = $props();
</script>

<svelte:head>
  <!-- TODO: add favicon
  <link rel="icon" href={favicon} />
  -->
  <title>{m.common__title()}</title>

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

{@render children?.()}
