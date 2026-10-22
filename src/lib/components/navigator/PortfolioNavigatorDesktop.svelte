<script lang="ts">
import { onMount, type Snippet } from 'svelte';
import { page } from '$app/state';

import { cn } from '#lib/utils/ui.js';

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '#lib/components/ui/tooltip/index.js';

import type {
  PortfolioMainNavItem,
  PortfolioMainNavSection,
  PortfolioSideLinkItem,
} from './portfolio-nav.types';

let {
  navItems = [],
  sideLinks = [],
  leftSection,
}: {
  navItems?: PortfolioMainNavItem[];
  sideLinks?: PortfolioSideLinkItem[];
  leftSection?: Snippet;
} = $props();

let activeSection = $state<string | null>(null);

$effect(() => {
  const currentPath = page.url.pathname;
  const currentHash = page.url.hash || '';

  const currentItem = navItems.find((item: PortfolioMainNavItem) => item.href === currentPath);

  if (currentItem?.sections && currentHash) {
    const sectionId = currentHash.slice(1);
    const matchingSection = currentItem.sections.find(
      (s: PortfolioMainNavSection) => s.id === sectionId,
    );
    if (matchingSection) {
      activeSection = currentHash;
    } else {
      activeSection = null;
    }
  } else {
    activeSection = null;
  }
});

let observer: IntersectionObserver | null = null;

function handleSectionClick(
  item: PortfolioMainNavItem,
  section: PortfolioMainNavSection,
  event: MouseEvent,
) {
  event.preventDefault();
  const targetId = section.id;
  const hash = `#${targetId}`;
  const targetUrl = `${item.href}${hash}`;

  if (page.url.pathname === item.href) {
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      activeSection = hash;
      window.history.replaceState(null, '', hash);
    }
  } else {
    window.location.href = targetUrl;
  }
}

function handlePageClick(item: PortfolioMainNavItem, event: MouseEvent) {
  if (!item.sections || item.sections.length === 0) return;

  event.preventDefault();
  window.location.href = item.href;
}

$effect(() => {
  if (typeof window === 'undefined') return;

  const currentPath = page.url.pathname;
  const currentItem = navItems.find((item: PortfolioMainNavItem) => item.href === currentPath);

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && currentItem?.sections) {
          const id = entry.target.id;
          const matchingSection = currentItem.sections.find(
            (s: PortfolioMainNavSection) => s.id === id,
          );
          if (matchingSection) {
            activeSection = `#${id}`;
          }
        }
      });
    },
    { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
  );

  if (currentItem?.sections) {
    currentItem.sections.forEach((section: PortfolioMainNavSection) => {
      const element = document.getElementById(section.id);
      if (element) {
        observer?.observe(element);
      }
    });
  }

  return () => {
    observer?.disconnect();
  };
});

onMount(() => {
  if (typeof window === 'undefined') return;

  function handleHashNavigation() {
    const hash = window.location.hash;
    const currentPath = page.url.pathname;
    const currentItem = navItems.find((item: PortfolioMainNavItem) => item.href === currentPath);

    if (hash && currentItem?.sections) {
      const sectionId = hash.slice(1);
      const matchingSection = currentItem.sections.find(
        (s: PortfolioMainNavSection) => s.id === sectionId,
      );
      if (matchingSection) {
        activeSection = hash;
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
      }
    }
  }

  handleHashNavigation();

  const handleHashChange = () => {
    handleHashNavigation();
  };
  window.addEventListener('hashchange', handleHashChange);

  return () => {
    window.removeEventListener('hashchange', handleHashChange);
  };
});
</script>

{#snippet activeIndicator()}
  <span
    class="pointer-events-none absolute inset-0 z-0 rounded-lg ring-1 ring-inset ring-primary/35 transition-shadow duration-200 ease-in-out"
  ></span>
{/snippet}

<nav
  data-portfolio-nav
  class="fixed left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-t border-border shadow-lg bottom-[env(safe-area-inset-bottom,0px)]"
>
  <div class="container mx-auto px-4">
    <div class="flex items-center justify-between gap-4 py-3">
      {#if leftSection}
        {@render leftSection()}
      {/if}

      <div class="flex items-center justify-center gap-1 flex-1">
        {#each navItems as item (item.href)}
          {@const isPageActive = page.url.pathname === item.href}
          {#if item.sections && item.sections.length > 0}
            <div class="flex items-center gap-1">
              {#if item.icon}
                <TooltipProvider delayDuration={0}>
                  <Tooltip delayDuration={0}>
                    <TooltipTrigger class="inline-flex">
                      <a
                        href={item.href}
                        onclick={(e) => handlePageClick(item, e)}
                        class={cn(
                          'relative flex items-center justify-center p-2 text-sm font-medium transition-colors duration-200 ease-in-out rounded-lg hover:bg-accent hover:text-accent-foreground',
                          isPageActive && !activeSection ? 'text-primary' : 'text-muted-foreground',
                        )}
                        aria-label={item.label}
                        aria-current={isPageActive && !activeSection ? 'page' : undefined}
                      >
                        <item.icon class="relative z-10 size-4 shrink-0" />
                        {#if isPageActive && !activeSection}
                          {@render activeIndicator()}
                        {/if}
                      </a>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      {item.label}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              {/if}
              <div
                class="flex items-center gap-0.5 rounded-lg border border-border/50 bg-card/50 px-1 py-0.5"
              >
                {#each item.sections as section (section.id)}
                  {@const isSectionActive = isPageActive && activeSection === `#${section.id}`}

                  {@const sectionHref = `${item.href}#${section.id}`}
                  <a
                    href={sectionHref}
                    onclick={(e) => handleSectionClick(item, section, e)}
                    class="relative px-3 py-2 text-sm font-medium transition-all duration-300 ease-in-out rounded-lg hover:bg-accent hover:text-accent-foreground {isSectionActive
                      ? 'text-primary'
                      : 'text-muted-foreground'}"
                    aria-current={isSectionActive ? 'page' : undefined}
                  >
                    <span class="relative z-10 flex items-center gap-2">
                      {#if section.icon}
                        <section.icon class="size-4 shrink-0" />
                      {/if}
                      {section.label}
                    </span>
                    {#if isSectionActive}
                      {@render activeIndicator()}
                    {/if}
                  </a>
                {/each}
              </div>
            </div>
          {:else}
            <a
              href={item.href}
              onclick={(e) => handlePageClick(item, e)}
              class="relative px-4 py-2 text-sm font-medium transition-all duration-300 ease-in-out rounded-lg hover:bg-accent hover:text-accent-foreground {isPageActive
                ? 'text-primary'
                : 'text-muted-foreground'}"
              aria-current={isPageActive ? 'page' : undefined}
            >
              <span class="relative z-10 flex items-center gap-2">
                {#if item.icon}
                  {@const Icon = item.icon}
                  <Icon class="size-4 shrink-0" />
                {/if}
                {item.label}
              </span>
              {#if isPageActive}
                {@render activeIndicator()}
              {/if}
            </a>
          {/if}
        {/each}
      </div>

      {#if sideLinks.length > 0}
        <div class="flex items-center gap-2">
          {#each sideLinks as item (item.href)}
            {@const isPageActive = page.url.pathname === item.href}
            <a
              href={item.href}
              class={cn(
                'relative px-3 py-2 text-xs text-muted-foreground font-medium underline-offset-4 transition-all duration-300 ease-in-out hover:text-accent-foreground hover:underline',
                isPageActive && 'text-primary',
              )}
              aria-current={isPageActive ? 'page' : undefined}
            >
              {item.label}
            </a>
          {/each}
        </div>
      {/if}
    </div>
  </div>
</nav>
