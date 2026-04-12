import type { Action } from 'svelte/action';

function isNativeGridMasonry(container: HTMLElement): boolean {
  return getComputedStyle(container).gridTemplateRows === 'masonry';
}

async function waitImagesLoaded(root: HTMLElement): Promise<void> {
  const images = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) resolve();
          else {
            img.addEventListener('load', () => resolve(), { once: true });
            img.addEventListener('error', () => resolve(), { once: true });
          }
        }),
    ),
  );
}

function clearPolyfill(container: HTMLElement): void {
  container.style.gridAutoRows = '';
  container.style.removeProperty('row-gap');
  for (const el of Array.from(container.children) as HTMLElement[]) {
    el.style.gridRowEnd = '';
  }
}

function layoutPolyfill(container: HTMLElement): void {
  const colGap = parseFloat(getComputedStyle(container).columnGap) || 0;
  container.style.gridAutoRows = '0px';
  container.style.setProperty('row-gap', '1px', 'important');

  requestAnimationFrame(() => {
    for (const item of Array.from(container.children) as HTMLElement[]) {
      const { height } = item.getBoundingClientRect();
      const span = Math.max(1, Math.round(height + colGap));
      item.style.gridRowEnd = `span ${span}`;
    }
  });
}

export const masonryLayout: Action<HTMLElement, { layoutKey: string }> = (node, params) => {
  let layoutKey = params.layoutKey;
  let cancelled = false;
  let ro: ResizeObserver | undefined;

  async function run(): Promise<void> {
    if (cancelled) return;

    if (isNativeGridMasonry(node)) {
      clearPolyfill(node);
      return;
    }

    try {
      await waitImagesLoaded(node);
    } catch {
      /* ignore */
    }
    if (cancelled) return;

    requestAnimationFrame(() => {
      if (cancelled || isNativeGridMasonry(node)) {
        clearPolyfill(node);
        return;
      }
      layoutPolyfill(node);
    });
  }

  function onResize(): void {
    if (cancelled || isNativeGridMasonry(node)) return;
    requestAnimationFrame(() => {
      if (cancelled || isNativeGridMasonry(node)) return;
      layoutPolyfill(node);
    });
  }

  void (async () => {
    await run();
    if (cancelled || isNativeGridMasonry(node)) return;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(onResize);
      ro.observe(node);
    }
  })();

  return {
    update(newParams: { layoutKey: string }) {
      if (newParams.layoutKey === layoutKey) return;
      layoutKey = newParams.layoutKey;
      void run();
    },
    destroy() {
      cancelled = true;
      ro?.disconnect();
      clearPolyfill(node);
    },
  };
};
