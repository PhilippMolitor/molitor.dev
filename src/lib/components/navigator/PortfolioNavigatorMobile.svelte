<script lang="ts">
import { onMount, type Snippet } from 'svelte';
import { page } from '$app/state';

import { cn } from '#lib/utils/ui.js';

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

const currentNavItem = $derived(
  navItems.find((item: PortfolioMainNavItem) => item.href === page.url.pathname) ?? null,
);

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
    class="pointer-events-none absolute inset-0 z-0 rounded-md ring-1 ring-inset ring-primary/35 transition-shadow duration-200 ease-in-out"
  ></span>
{/snippet}

<nav
  data-portfolio-nav
  class="fixed bottom-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-t border-border shadow-lg"
>
  <div class="container mx-auto max-w-full px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
    <div class="flex items-center gap-2">
      {#if leftSection}
        <div class="shrink-0">
          {@render leftSection()}
        </div>
      {/if}

      <div
        class="flex min-w-0 flex-1 touch-pan-x items-stretch gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Main navigation"
      >
        {#each navItems as item (item.href)}
          {@const isPageActive = page.url.pathname === item.href}
          {#if item.sections && item.sections.length > 0}
            <a
              href={item.href}
              onclick={(e) => handlePageClick(item, e)}
              class={cn(
                'relative flex min-h-11 min-w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium leading-tight transition-colors duration-200 ease-in-out',
                'hover:bg-accent hover:text-accent-foreground',
                isPageActive ? 'text-primary' : 'text-muted-foreground',
              )}
              aria-label={item.label}
              aria-current={isPageActive && !activeSection ? 'page' : undefined}
            >
              {#if item.icon}
                <item.icon class="relative z-10 size-5 shrink-0" />
              {/if}
              <span class="relative z-10 max-w-18 truncate text-center">{item.label}</span>
              {#if isPageActive && !activeSection}
                {@render activeIndicator()}
              {/if}
            </a>
          {:else}
            <a
              href={item.href}
              onclick={(e) => handlePageClick(item, e)}
              class={cn(
                'relative flex min-h-11 min-w-17 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg px-2 py-1.5 text-[11px] font-medium leading-tight transition-colors duration-200 ease-in-out',
                'hover:bg-accent hover:text-accent-foreground',
                isPageActive ? 'text-primary' : 'text-muted-foreground',
              )}
              aria-current={isPageActive ? 'page' : undefined}
            >
              {#if item.icon}
                {@const Icon = item.icon}
                <Icon class="relative z-10 size-5 shrink-0" />
              {/if}
              <span class="relative z-10 max-w-18 truncate text-center">{item.label}</span>
              {#if isPageActive}
                {@render activeIndicator()}
              {/if}
            </a>
          {/if}
        {/each}
      </div>
    </div>

    {#if currentNavItem?.sections && currentNavItem.sections.length > 0}
      <div
        class="mt-1.5 flex touch-pan-x gap-1.5 overflow-x-auto border-t border-border/40 pt-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Page sections"
      >
        {#each currentNavItem.sections as section (section.id)}
          {@const isSectionActive = activeSection === `#${section.id}`}
          {@const sectionHref = `${currentNavItem.href}#${section.id}`}
          <a
            href={sectionHref}
            onclick={(e) => handleSectionClick(currentNavItem, section, e)}
            class={cn(
              'relative shrink-0 rounded-full border border-border/60 bg-card/60 px-3 py-1.5 text-xs font-medium transition-colors duration-200',
              'hover:bg-accent hover:text-accent-foreground',
              isSectionActive ? 'border-primary/40 text-primary' : 'text-muted-foreground',
            )}
            aria-current={isSectionActive ? 'page' : undefined}
          >
            <span class="relative z-10 flex items-center gap-1.5">
              {#if section.icon}
                <section.icon class="size-3.5 shrink-0" />
              {/if}
              {section.label}
            </span>
            {#if isSectionActive}
              {@render activeIndicator()}
            {/if}
          </a>
        {/each}
      </div>
    {/if}

    {#if sideLinks.length > 0}
      <div
        class="mt-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-border/30 pt-1.5"
      >
        {#each sideLinks as item (item.href)}
          {@const isPageActive = page.url.pathname === item.href}
          <a
            href={item.href}
            class={cn(
              'text-[11px] font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-accent-foreground hover:underline',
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
</nav>
