<script lang="ts">
import { cn } from '$lib/utils/ui';

interface Props {
  /** Literal string (static forms only); not shipped in the client bundle. */
  text?: string;
  /** Name of an env var (e.g. IMPRINT_CONTACT_EMAIL); value is read at build/dev via vite-plugin-text-image. */
  fromEnv?: string;
  /** Passed through to SVG as `font-size` (e.g. `16px`, `12pt`). Default: `16px`. */
  fontSize?: string;
  /** SVG/CSS `fill` for the text. Default: `#ffffff`. */
  textColor?: string;
  /** Background behind the text. Default: `#000000`. */
  backgroundColor?: string;
  class?: string;
}

// eslint-disable-next-line svelte/no-unused-props
let { class: className }: Props = $props();
</script>

<!-- Replaced at build by vite-plugin-text-image -->
<img
  src=""
  alt=""
  role="presentation"
  class={cn('inline-block h-1lh w-auto max-w-full object-contain align-middle', className)}
/>
