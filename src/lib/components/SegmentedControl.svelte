<script lang="ts">
import { tick } from 'svelte';

import { cn } from '#lib/utils/ui.js';

import type { Component } from 'svelte';

export type SegmentedControlItem<Value extends string = string> = {
  readonly value: Value;
  readonly label: string;
  readonly title?: string;
  readonly icon?: Component<{ class?: string }>;
};

type SegmentedControlProps<Value extends string = string> = {
  readonly items: readonly SegmentedControlItem<Value>[];
  value: Value;
  readonly ariaLabel?: string;
  readonly class?: string;
  readonly onChange?: (value: Value) => void;
};

let {
  items,
  value,
  ariaLabel = 'Segmented control',
  class: className,
  onChange,
}: SegmentedControlProps = $props();

let rootRef = $state<HTMLDivElement | null>(null);
let indicatorRef = $state<HTMLDivElement | null>(null);
let itemRefs = $state<(HTMLButtonElement | null)[]>([]);
let hasEnabledIndicatorTransitions = false;
let isIndicatorReady = $state(false);

const activeIndex = $derived.by(() => {
  const idx = items.findIndex((item) => item.value === value);
  return idx >= 0 ? idx : 0;
});

function activateIndex(index: number) {
  const next = items[index];
  if (!next || next.value === value) {
    return;
  }

  value = next.value;
  onChange?.(next.value);
}

async function handleKeydown(event: KeyboardEvent) {
  if (items.length === 0) return;

  if (
    event.key !== 'ArrowLeft' &&
    event.key !== 'ArrowRight' &&
    event.key !== 'Home' &&
    event.key !== 'End'
  ) {
    return;
  }

  event.preventDefault();

  const len = items.length;
  let idx = activeIndex;

  switch (event.key) {
    case 'ArrowLeft':
      idx = (idx - 1 + len) % len;
      break;
    case 'ArrowRight':
      idx = (idx + 1) % len;
      break;
    case 'Home':
      idx = 0;
      break;
    case 'End':
      idx = len - 1;
      break;
    default:
      return;
  }

  activateIndex(idx);
  await tick();
  itemRefs[idx]?.focus();
}

function setRootRef(node: HTMLDivElement) {
  rootRef = node;
  return {
    destroy() {
      if (rootRef === node) rootRef = null;
    },
  };
}

function setIndicatorRef(node: HTMLDivElement) {
  indicatorRef = node;
  return {
    destroy() {
      if (indicatorRef === node) indicatorRef = null;
    },
  };
}

function setItemRef(node: HTMLButtonElement, index: number) {
  itemRefs[index] = node;
  return {
    destroy() {
      if (itemRefs[index] === node) itemRefs[index] = null;
    },
  };
}

function handleResize() {
  if (!rootRef || !indicatorRef) return;

  const activeButton = itemRefs[activeIndex];
  if (!activeButton) return;

  const containerRect = rootRef.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();
  const left = buttonRect.left - containerRect.left;

  indicatorRef.style.width = `${buttonRect.width}px`;
  indicatorRef.style.transform = `translateX(${left}px)`;
}

$effect(() => {
  if (!rootRef || !indicatorRef) return;

  const activeButton = itemRefs[activeIndex];
  if (!activeButton) return;

  const containerRect = rootRef.getBoundingClientRect();
  const buttonRect = activeButton.getBoundingClientRect();
  const left = buttonRect.left - containerRect.left;

  indicatorRef.style.width = `${buttonRect.width}px`;
  indicatorRef.style.transform = `translateX(${left}px)`;

  if (!hasEnabledIndicatorTransitions) {
    indicatorRef.classList.remove('transition-none');
    indicatorRef.classList.add('transition-[transform,width]', 'duration-300', 'ease-out');
    hasEnabledIndicatorTransitions = true;
  }

  if (!isIndicatorReady) {
    isIndicatorReady = true;
  }
});
</script>

<svelte:window onresize={handleResize} />

<div
  use:setRootRef
  class={cn(
    'relative isolate flex items-center rounded-xl border border-border bg-muted/35 p-1',
    className,
  )}
  role="radiogroup"
  aria-label={ariaLabel}
  tabindex="0"
  onkeydown={handleKeydown}
>
  <div
    use:setIndicatorRef
    class={cn(
      'pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-primary shadow-sm transition-none',
      isIndicatorReady ? 'opacity-100' : 'opacity-0',
    )}
    style="width: 0px; transform: translateX(0px);"
    aria-hidden="true"
  ></div>

  {#each items as item, i (item.value)}
    {@const isActive = i === activeIndex}
    {@const Icon = item.icon}

    <button
      type="button"
      use:setItemRef={i}
      role="radio"
      aria-checked={isActive}
      tabindex={isActive ? 0 : -1}
      aria-label={item.label}
      title={item.title ?? item.label}
      onclick={() => activateIndex(i)}
      class={cn(
        'relative z-10 flex min-w-10 items-center justify-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ease-out',
        isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {#if Icon}
        <Icon class="m-0 size-4 shrink-0" />
        <span class="sr-only">{item.label}</span>
      {:else}
        {item.label}
      {/if}
    </button>
  {/each}
</div>
