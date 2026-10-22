<script lang="ts">
import { onMount } from 'svelte';

import type { Snippet } from 'svelte';

import type * as PortfolioNavTypes from '#lib/components/navigator/portfolio-nav.types.js';
import { attachPortfolioNavHeightSync } from '#lib/components/navigator/portfolio-nav-height.js';
import PortfolioNavigatorDesktop from '#lib/components/navigator/PortfolioNavigatorDesktop.svelte';
import PortfolioNavigatorMobile from '#lib/components/navigator/PortfolioNavigatorMobile.svelte';

export type {
  PortfolioMainNavItem,
  PortfolioMainNavSection,
  PortfolioSideLinkItem,
} from './portfolio-nav.types';

let {
  navItems = [],
  sideLinks = [],
  leftSection,
  children,
}: {
  navItems?: PortfolioNavTypes.PortfolioMainNavItem[];
  sideLinks?: PortfolioNavTypes.PortfolioSideLinkItem[];
  leftSection?: Snippet;
  children?: Snippet;
} = $props();

onMount(() => attachPortfolioNavHeightSync());
</script>

<div class="flex min-h-svh w-full flex-col">
  <main class="flex-1">
    {@render children?.()}
  </main>

  <div class="md:hidden">
    <PortfolioNavigatorMobile {navItems} {sideLinks} {leftSection} />
  </div>

  <div class="hidden md:block">
    <PortfolioNavigatorDesktop {navItems} {sideLinks} {leftSection} />
  </div>
</div>
