<script lang="ts">
import CameraIcon from '@lucide/svelte/icons/camera';
import HomeIcon from '@lucide/svelte/icons/home';

import { m } from '#lib/i18n/messages.js';

import type {
  PortfolioMainNavItem,
  PortfolioSideLinkItem,
} from '#lib/components/navigator/portfolio-nav.types.js';
import PortfolioLayout from '#lib/components/portfolio/PortfolioLayout.svelte';
import ThemeSwitcher from '#lib/components/ThemeSwitcher.svelte';

let { children } = $props();

const navItems = $derived<PortfolioMainNavItem[]>([
  {
    href: '/',
    label: m.nav__home(),
    icon: HomeIcon,
  },
  {
    href: '/photography',
    label: m.nav__photography(),
    icon: CameraIcon,
  },
]);

const sideLinks = $derived<PortfolioSideLinkItem[]>([
  {
    href: '/imprint',
    label: m.legal__imprint(),
  },
]);
</script>

<PortfolioLayout {navItems} {sideLinks}>
  {#snippet leftSection()}
    <ThemeSwitcher />
  {/snippet}

  {@render children?.()}
</PortfolioLayout>
