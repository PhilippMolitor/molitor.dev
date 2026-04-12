<script lang="ts">
import { tick } from 'svelte';

import { cn } from '$lib/utils/ui';
import { XIcon } from '@lucide/svelte';
import ApertureIcon from '@lucide/svelte/icons/aperture';
import CalendarIcon from '@lucide/svelte/icons/calendar';
import CameraIcon from '@lucide/svelte/icons/camera';
import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
import CopyrightIcon from '@lucide/svelte/icons/copyright';
import InfoIcon from '@lucide/svelte/icons/info';
import MapPinIcon from '@lucide/svelte/icons/map-pin';
import MinusIcon from '@lucide/svelte/icons/minus';
import PlusIcon from '@lucide/svelte/icons/plus';
import SquareIcon from '@lucide/svelte/icons/square';

import { m } from '$lib/i18n/messages';

import PhotographyLightboxMinimap from '$lib/components/photography/PhotographyLightboxMinimap.svelte';
import { usePhotographyThumbnailExif } from '$lib/components/photography/usePhotographyThumbnailExif.svelte';
import { Button } from '$lib/components/ui/button';
import { ButtonGroup } from '$lib/components/ui/button-group';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '$lib/components/ui/tooltip';

import type { PhotographyItem } from '$lib/photography/types';

const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const ZOOM_BUTTON_FACTOR = 1.2;

let {
  item = $bindable<PhotographyItem | null>(null),
  items,
  minimapTimeoutMs = 3000,
} = $props<{
  item?: PhotographyItem | null;
  items: PhotographyItem[];
  minimapTimeoutMs?: number | false;
}>();

const thumbnailExif = usePhotographyThumbnailExif({
  fetchImpl: fetch,
  getItem: () => item,
});

const detailMetadata = $derived(
  item ? { ...item.metadata, ...(thumbnailExif.exifPartial ?? {}) } : undefined,
);

const minimapTimeoutEnabled = $derived(minimapTimeoutMs !== false && minimapTimeoutMs >= 0);

const lightboxImgSrc = $derived(item ? item.image.original : '');
const lightboxMinimapSrc = $derived(item ? item.image.thumbnail : '');

let scale = $state(1);
let panX = $state(0);
let panY = $state(0);

let closeButtonEl = $state<HTMLButtonElement | null>(null);
let viewportEl = $state<HTMLDivElement | null>(null);
let lightboxImgEl = $state<HTMLImageElement | null>(null);
let transformEl = $state<HTMLDivElement | null>(null);

let viewportSize = $state({ w: 0, h: 0 });
let imageSize = $state({ w: 0, h: 0 });

let dragPointerId = $state<number | null>(null);
let dragLastX = 0;
let dragLastY = 0;
let dragLastTs = 0;
let dragVelocityX = 0;
let dragVelocityY = 0;

let pinchStartDistance = 0;
let pinchStartScale = 1;
let pinchStartPanX = 0;
let pinchStartPanY = 0;
let pinchStartMidX = 0;
let pinchStartMidY = 0;

let gestureLastScale = 1;

let lastPointerInViewport = $state<{ x: number; y: number } | null>(null);

let renderRafId: number | null = null;
let animationRafId: number | null = null;
let momentumRafId: number | null = null;

type SafariGestureEvent = Event & {
  scale: number;
  clientX: number;
  clientY: number;
};

type Bounds = {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
};

$effect(() => {
  if (item) {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }
});

$effect(() => {
  if (item) {
    void tick().then(() => closeButtonEl?.focus());
  }
});

$effect(() => {
  if (!item || !viewportEl) return;
  const vp = viewportEl;
  const syncSizes = () => {
    viewportSize = { w: vp.clientWidth, h: vp.clientHeight };
    if (lightboxImgEl) {
      imageSize = { w: lightboxImgEl.offsetWidth, h: lightboxImgEl.offsetHeight };
    }
  };
  const ro = new ResizeObserver(() => {
    hardClampCurrent();
    scheduleRender();
    syncSizes();
  });
  ro.observe(vp);
  if (lightboxImgEl) ro.observe(lightboxImgEl);
  syncSizes();
  return () => ro.disconnect();
});

$effect(() => {
  if (!item) {
    cancelAllMotion();
    dragPointerId = null;
    lastPointerInViewport = null;
    return;
  }

  cancelAllMotion();
  scale = MIN_ZOOM;
  panX = 0;
  panY = 0;
  lastPointerInViewport = null;
  imageSize = { w: 0, h: 0 };

  void tick().then(() => {
    hardClampCurrent();
    applyTransform();
  });
});

function applyTransform() {
  if (!transformEl) return;
  transformEl.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
}

function scheduleRender() {
  if (renderRafId !== null) return;
  renderRafId = requestAnimationFrame(() => {
    renderRafId = null;
    applyTransform();
  });
}

function cancelRenderRaf() {
  if (renderRafId !== null) {
    cancelAnimationFrame(renderRafId);
    renderRafId = null;
  }
}

function cancelAnimation() {
  if (animationRafId !== null) {
    cancelAnimationFrame(animationRafId);
    animationRafId = null;
  }
}

function cancelMomentum() {
  if (momentumRafId !== null) {
    cancelAnimationFrame(momentumRafId);
    momentumRafId = null;
  }
}

function cancelAllMotion() {
  cancelAnimation();
  cancelMomentum();
  cancelRenderRaf();
}

function navigateLightbox(delta: -1 | 1) {
  const current = item;
  if (!current) return;
  const idx = items.findIndex((x: PhotographyItem) => x.id === current.id);
  if (idx < 0) return;
  const next = idx + delta;
  if (next < 0 || next >= items.length) return;
  item = items[next];
}

function closeLightbox() {
  cancelAllMotion();
  item = null;
  dragPointerId = null;
  lastPointerInViewport = null;
}

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function getBounds(scaleValue: number): Bounds | null {
  if (!viewportEl || !lightboxImgEl || !item) return null;
  const Vw = viewportEl.clientWidth;
  const Vh = viewportEl.clientHeight;
  const iw = lightboxImgEl.offsetWidth;
  const ih = lightboxImgEl.offsetHeight;
  if (Vw <= 0 || Vh <= 0 || iw <= 0 || ih <= 0) return null;

  const Ix = iw * scaleValue;
  const Iy = ih * scaleValue;

  const minX = Ix <= Vw ? (Vw - Ix) / 2 : Vw - Ix;
  const maxX = Ix <= Vw ? (Vw - Ix) / 2 : 0;
  const minY = Iy <= Vh ? (Vh - Iy) / 2 : Vh - Iy;
  const maxY = Iy <= Vh ? (Vh - Iy) / 2 : 0;

  return { minX, maxX, minY, maxY };
}

function resolveHardClamp(scaleValue: number, x: number, y: number) {
  const bounds = getBounds(scaleValue);
  if (!bounds) return { panX: x, panY: y };
  return {
    panX: Math.min(bounds.maxX, Math.max(bounds.minX, x)),
    panY: Math.min(bounds.maxY, Math.max(bounds.minY, y)),
  };
}

function hardClampCurrent() {
  const clamped = resolveHardClamp(scale, panX, panY);
  panX = clamped.panX;
  panY = clamped.panY;
}

function viewportCoordsFromClient(
  clientX: number,
  clientY: number,
): { x: number; y: number } | null {
  if (!viewportEl) return null;
  const rect = viewportEl.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function computeZoomTarget(mx: number, my: number, factor: number) {
  const sOld = scale;
  const sNew = clampZoom(sOld * factor);
  if (Math.abs(sNew - sOld) < 1e-6) return null;

  const wx = (mx - panX) / sOld;
  const wy = (my - panY) / sOld;
  const targetPanX = mx - wx * sNew;
  const targetPanY = my - wy * sNew;
  const clamped = resolveHardClamp(sNew, targetPanX, targetPanY);
  return { scale: sNew, panX: clamped.panX, panY: clamped.panY };
}

function animateTo(targetScale: number, targetPanX: number, targetPanY: number, durationMs = 200) {
  cancelAnimation();
  cancelRenderRaf();

  const startScale = scale;
  const startPanX = panX;
  const startPanY = panY;
  const t0 = performance.now();

  animationRafId = requestAnimationFrame(function frame(now: number) {
    const t = Math.min(1, (now - t0) / durationMs);
    const ease = 1 - (1 - t) ** 3;
    scale = startScale + (targetScale - startScale) * ease;
    panX = startPanX + (targetPanX - startPanX) * ease;
    panY = startPanY + (targetPanY - startPanY) * ease;
    applyTransform();

    if (t < 1) {
      animationRafId = requestAnimationFrame(frame);
      return;
    }

    animationRafId = null;
    scale = targetScale;
    panX = targetPanX;
    panY = targetPanY;
    applyTransform();
  });
}

function animateSnapBack(
  durationMs = 180,
  anchor: { x: number; y: number } | null = lastPointerInViewport,
) {
  const targetScale = clampZoom(scale);
  let targetPanX = panX;
  let targetPanY = panY;

  if (anchor && scale > 0 && Math.abs(targetScale - scale) > 1e-6) {
    // Preserve the anchor point while snapping overshoot scale back into hard limits.
    const wx = (anchor.x - panX) / scale;
    const wy = (anchor.y - panY) / scale;
    targetPanX = anchor.x - wx * targetScale;
    targetPanY = anchor.y - wy * targetScale;
  }

  const clamped = resolveHardClamp(targetScale, targetPanX, targetPanY);
  const closeEnough =
    Math.abs(targetScale - scale) < 1e-4 &&
    Math.abs(clamped.panX - panX) < 0.5 &&
    Math.abs(clamped.panY - panY) < 0.5;

  if (closeEnough) {
    scale = targetScale;
    panX = clamped.panX;
    panY = clamped.panY;
    scheduleRender();
    return;
  }

  animateTo(targetScale, clamped.panX, clamped.panY, durationMs);
}

function animateResetView() {
  const targetScale = MIN_ZOOM;
  const clamped = resolveHardClamp(targetScale, 0, 0);
  animateTo(targetScale, clamped.panX, clamped.panY, 200);
}

function zoomTowardsViewportPoint(mx: number, my: number, factor: number) {
  const sOld = scale;
  if (sOld <= 0) return;
  const nextScaleRaw = sOld * factor;
  const nextScale = clampZoom(nextScaleRaw);
  if (Math.abs(nextScale - sOld) < 1e-6) return;

  const wx = (mx - panX) / sOld;
  const wy = (my - panY) / sOld;

  scale = nextScale;
  panX = mx - wx * nextScale;
  panY = my - wy * nextScale;

  hardClampCurrent();

  scheduleRender();
}

function zoomBy(factor: number) {
  if (!viewportEl) return;
  const W = viewportEl.clientWidth;
  const H = viewportEl.clientHeight;
  const p = lastPointerInViewport;
  const mx = p?.x ?? W / 2;
  const my = p?.y ?? H / 2;
  const target = computeZoomTarget(mx, my, factor);
  if (!target) return;
  animateTo(target.scale, target.panX, target.panY, 180);
}

function startMomentum(initialVx: number, initialVy: number) {
  cancelMomentum();
  let vx = initialVx;
  let vy = initialVy;
  const friction = 0.92;
  const minVelocity = 0.2;

  momentumRafId = requestAnimationFrame(function step() {
    vx *= friction;
    vy *= friction;

    if (Math.abs(vx) < minVelocity && Math.abs(vy) < minVelocity) {
      momentumRafId = null;
      hardClampCurrent();
      scheduleRender();
      return;
    }

    panX += vx;
    panY += vy;
    hardClampCurrent();
    scheduleRender();
    momentumRafId = requestAnimationFrame(step);
  });
}

function bindLightboxViewport(node: HTMLDivElement) {
  const supportsGestureEvents = typeof window !== 'undefined' && 'GestureEvent' in window;

  const wheel = (e: WheelEvent) => {
    e.preventDefault();
    cancelAnimation();
    cancelMomentum();

    const rect = node.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const isPinchGesture = e.ctrlKey || e.metaKey;

    if (isPinchGesture && supportsGestureEvents) {
      return;
    }

    if (isPinchGesture) {
      zoomTowardsViewportPoint(mx, my, Math.exp(-e.deltaY * 0.01));
      return;
    }

    if (scale > MIN_ZOOM + 0.001) {
      panX -= e.deltaX;
      panY -= e.deltaY;
      hardClampCurrent();
      scheduleRender();
      return;
    }

    const factor = e.deltaY < 0 ? 1.08 : 1 / 1.08;
    zoomTowardsViewportPoint(mx, my, factor);
  };

  const gestureStart = (e: SafariGestureEvent) => {
    e.preventDefault();
    cancelAnimation();
    cancelMomentum();
    gestureLastScale = 1;
  };

  const gestureChange = (e: SafariGestureEvent) => {
    e.preventDefault();
    const rect = node.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const incrementalFactor = e.scale / gestureLastScale;
    gestureLastScale = e.scale;
    zoomTowardsViewportPoint(mx, my, incrementalFactor);
  };

  const gestureEnd = (e: SafariGestureEvent) => {
    e.preventDefault();
    const rect = node.getBoundingClientRect();
    animateSnapBack(170, { x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const touchMove = (e: TouchEvent) => onViewportTouchMove(e);
  node.addEventListener('wheel', wheel, { passive: false });
  node.addEventListener('touchmove', touchMove, { passive: false });
  if (supportsGestureEvents) {
    node.addEventListener('gesturestart', gestureStart as EventListener, { passive: false });
    node.addEventListener('gesturechange', gestureChange as EventListener, { passive: false });
    node.addEventListener('gestureend', gestureEnd as EventListener, { passive: false });
  }

  return () => {
    node.removeEventListener('wheel', wheel);
    node.removeEventListener('touchmove', touchMove);
    if (supportsGestureEvents) {
      node.removeEventListener('gesturestart', gestureStart as EventListener);
      node.removeEventListener('gesturechange', gestureChange as EventListener);
      node.removeEventListener('gestureend', gestureEnd as EventListener);
    }
  };
}

function onViewportPointerDown(e: PointerEvent) {
  const local = viewportCoordsFromClient(e.clientX, e.clientY);
  if (local) lastPointerInViewport = local;
  if (scale <= MIN_ZOOM + 0.001 || e.button !== 0) return;

  cancelAnimation();
  cancelMomentum();

  dragVelocityX = 0;
  dragVelocityY = 0;
  dragLastTs = performance.now();
  dragPointerId = e.pointerId;
  dragLastX = e.clientX;
  dragLastY = e.clientY;
  viewportEl?.setPointerCapture(e.pointerId);
}

function onViewportPointerMove(e: PointerEvent) {
  const local = viewportCoordsFromClient(e.clientX, e.clientY);
  if (local) lastPointerInViewport = local;
  if (dragPointerId !== e.pointerId) return;

  const dx = e.clientX - dragLastX;
  const dy = e.clientY - dragLastY;
  const now = performance.now();
  const dt = Math.max(1, now - dragLastTs);

  dragLastX = e.clientX;
  dragLastY = e.clientY;
  dragLastTs = now;

  const vx = (dx / dt) * 16.67;
  const vy = (dy / dt) * 16.67;
  dragVelocityX = dragVelocityX * 0.75 + vx * 0.25;
  dragVelocityY = dragVelocityY * 0.75 + vy * 0.25;

  panX += dx;
  panY += dy;
  hardClampCurrent();
  scheduleRender();
}

function onViewportPointerUp(e: PointerEvent) {
  if (dragPointerId !== e.pointerId) return;

  dragPointerId = null;
  try {
    viewportEl?.releasePointerCapture(e.pointerId);
  } catch {
    /* ignore */
  }

  const speed = Math.hypot(dragVelocityX, dragVelocityY);
  if (speed > 1.0) {
    startMomentum(dragVelocityX, dragVelocityY);
  } else {
    animateSnapBack(170);
  }
}

function onViewportPointerLeave() {
  lastPointerInViewport = null;
}

function touchDistance(a: Touch, b: Touch) {
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
}

function touchMidpoint(a: Touch, b: Touch): { x: number; y: number } {
  if (!viewportEl) return { x: 0, y: 0 };
  const rect = viewportEl.getBoundingClientRect();
  return {
    x: (a.clientX + b.clientX) / 2 - rect.left,
    y: (a.clientY + b.clientY) / 2 - rect.top,
  };
}

function onViewportTouchStart(e: TouchEvent) {
  if (e.touches.length !== 2) return;

  cancelAnimation();
  cancelMomentum();

  pinchStartDistance = touchDistance(e.touches[0], e.touches[1]);
  pinchStartScale = scale;
  pinchStartPanX = panX;
  pinchStartPanY = panY;
  const mid = touchMidpoint(e.touches[0], e.touches[1]);
  pinchStartMidX = mid.x;
  pinchStartMidY = mid.y;
}

function onViewportTouchMove(e: TouchEvent) {
  if (e.touches.length !== 2 || pinchStartDistance <= 0) return;
  e.preventDefault();

  const d = touchDistance(e.touches[0], e.touches[1]);
  const sNew = clampZoom(pinchStartScale * (d / pinchStartDistance));
  const wx = (pinchStartMidX - pinchStartPanX) / pinchStartScale;
  const wy = (pinchStartMidY - pinchStartPanY) / pinchStartScale;
  const mid = touchMidpoint(e.touches[0], e.touches[1]);

  scale = sNew;
  panX = mid.x - wx * sNew;
  panY = mid.y - wy * sNew;
  hardClampCurrent();
  scheduleRender();
}

function onViewportTouchEnd(e: TouchEvent) {
  if (e.touches.length >= 2) return;
  pinchStartDistance = 0;
  animateSnapBack(180);
}

function onWindowKeydown(e: KeyboardEvent) {
  const open = item;
  if (!open) return;

  if (e.key === 'Escape') {
    e.preventDefault();
    closeLightbox();
    return;
  }

  if (e.key === 'ArrowLeft') {
    const idx = items.findIndex((x: PhotographyItem) => x.id === open.id);
    if (idx > 0) {
      e.preventDefault();
      navigateLightbox(-1);
    }
    return;
  }

  if (e.key === 'ArrowRight') {
    const idx = items.findIndex((x: PhotographyItem) => x.id === open.id);
    if (idx >= 0 && idx < items.length - 1) {
      e.preventDefault();
      navigateLightbox(1);
    }
  }
}

const viewportCursor = $derived(dragPointerId !== null ? 'cursor-grabbing' : 'cursor-grab');

const lightboxIndex = $derived.by(() => {
  const current = item;
  if (!current) return -1;
  return items.findIndex((x: PhotographyItem) => x.id === current.id);
});

const canGoLightboxPrevious = $derived(lightboxIndex > 0);
const canGoLightboxNext = $derived(lightboxIndex >= 0 && lightboxIndex < items.length - 1);

let minimapIdleHidden = $state(false);

$effect(() => {
  if (!item) {
    minimapIdleHidden = false;
    return;
  }
  if (!minimapTimeoutEnabled) {
    minimapIdleHidden = false;
    return;
  }
  void scale;
  void panX;
  void panY;
  void viewportSize.w;
  void viewportSize.h;

  minimapIdleHidden = false;
  const ms = minimapTimeoutMs as number;
  const id = setTimeout(() => {
    minimapIdleHidden = true;
  }, ms);
  return () => clearTimeout(id);
});

const minimapClass = $derived(
  cn(
    'absolute bottom-3 left-3 z-20 transition-opacity duration-300 ease-out',
    minimapTimeoutEnabled && minimapIdleHidden && 'pointer-events-none opacity-0',
  ),
);

/** Full-size image fade-in when src resolves (avoids a hard pop on open / slide). */
let lightboxImageVisible = $state(false);

$effect(() => {
  void item?.id;
  lightboxImageVisible = false;
});
</script>

<svelte:window onkeydown={onWindowKeydown} />

{#if item}
  <div class="fixed inset-0 z-100 flex bg-black/88 backdrop-blur-sm" role="presentation">
    <div
      class="relative flex min-h-0 min-w-0 flex-1 flex-col outline-none"
      role="dialog"
      aria-modal="true"
      aria-label={m.photography__lightbox_dialog_label()}
      tabindex="-1"
    >
      <div class="pointer-events-auto absolute right-3 top-3 z-20 flex items-center gap-2">
        <ButtonGroup>
          <Button
            variant="outline"
            size="icon"
            aria-label={m.photography__lightbox_previous()}
            disabled={!canGoLightboxPrevious}
            onclick={() => navigateLightbox(-1)}
          >
            <ChevronLeftIcon class="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={m.photography__lightbox_next()}
            disabled={!canGoLightboxNext}
            onclick={() => navigateLightbox(1)}
          >
            <ChevronRightIcon class="size-4" />
          </Button>
        </ButtonGroup>
        <Button
          bind:ref={closeButtonEl}
          variant="outline"
          size="icon"
          class="text-xl font-light leading-none"
          aria-label={m.common__close()}
          onclick={closeLightbox}
        >
          <XIcon class="size-4" />
        </Button>
      </div>
      <div
        class="pointer-events-auto absolute bottom-3 right-3 z-20 flex flex-col items-end gap-1.5"
      >
        <TooltipProvider delayDuration={250}>
          <Tooltip>
            <TooltipTrigger class="inline-flex">
              <Button variant="outline" size="icon" aria-label={m.photography__lightbox_details()}>
                <InfoIcon class="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent
              side="left"
              align="start"
              sideOffset={8}
              class="z-110 max-w-xs border border-border bg-popover p-3 text-left text-popover-foreground shadow-md"
              arrowClasses="border border-border bg-popover"
            >
              <dl class="m-0 grid gap-1.5 text-xs">
                {#if detailMetadata?.camera}
                  <div class="flex items-start gap-1.5">
                    <dt class="m-0 flex shrink-0 items-center gap-1 text-muted-foreground">
                      <CameraIcon class="size-3.5" />
                      {m.photography__meta_camera()}
                    </dt>
                    <dd class="m-0 min-w-0">{detailMetadata.camera}</dd>
                  </div>
                {/if}
                {#if detailMetadata?.lens}
                  <div class="flex items-start gap-1.5">
                    <dt class="m-0 flex shrink-0 items-center gap-1 text-muted-foreground">
                      <ApertureIcon class="size-3.5" />
                      {m.photography__meta_lens()}
                    </dt>
                    <dd class="m-0 min-w-0">{detailMetadata.lens}</dd>
                  </div>
                {/if}
                {#if detailMetadata?.location}
                  <div class="flex items-start gap-1.5">
                    <dt class="m-0 flex shrink-0 items-center gap-1 text-muted-foreground">
                      <MapPinIcon class="size-3.5" />
                      {m.photography__meta_location()}
                    </dt>
                    <dd class="m-0 min-w-0">{detailMetadata.location}</dd>
                  </div>
                {/if}
                {#if detailMetadata?.date}
                  <div class="flex items-start gap-1.5">
                    <dt class="m-0 flex shrink-0 items-center gap-1 text-muted-foreground">
                      <CalendarIcon class="size-3.5" />
                      {m.photography__meta_date()}
                    </dt>
                    <dd class="m-0 min-w-0">
                      {m.photography__date_formatted({ date: detailMetadata.date })}
                    </dd>
                  </div>
                {/if}
                <div class="flex items-start gap-1.5">
                  <dt class="m-0 flex shrink-0 items-center gap-1 text-muted-foreground">
                    <CopyrightIcon class="size-3.5" />
                    {m.photography__meta_license()}
                  </dt>
                  <dd class="m-0 min-w-0">{m.photography__license_cc_by_nc_nd()}</dd>
                </div>
              </dl>
            </TooltipContent>
          </Tooltip>

          <ButtonGroup orientation="vertical">
            <Button
              variant="outline"
              size="icon"
              aria-label={m.photography__lightbox_zoom_in()}
              onclick={() => zoomBy(ZOOM_BUTTON_FACTOR)}
            >
              <PlusIcon class="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={m.photography__lightbox_zoom_reset()}
              onclick={animateResetView}
            >
              <SquareIcon class="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={m.photography__lightbox_zoom_out()}
              onclick={() => zoomBy(1 / ZOOM_BUTTON_FACTOR)}
            >
              <MinusIcon class="size-4" />
            </Button>
          </ButtonGroup>
        </TooltipProvider>
      </div>

      <div
        class={cn('min-h-0 flex-1 touch-none overflow-hidden', viewportCursor)}
        role="presentation"
        bind:this={viewportEl}
        {@attach bindLightboxViewport}
        onpointerdown={onViewportPointerDown}
        onpointermove={onViewportPointerMove}
        onpointerup={onViewportPointerUp}
        onpointercancel={onViewportPointerUp}
        onpointerleave={onViewportPointerLeave}
        ontouchstart={onViewportTouchStart}
        ontouchend={onViewportTouchEnd}
        ontouchcancel={onViewportTouchEnd}
      >
        <PhotographyLightboxMinimap
          class={minimapClass}
          viewportWidth={viewportSize.w}
          viewportHeight={viewportSize.h}
          imageWidth={imageSize.w}
          imageHeight={imageSize.h}
          {scale}
          {panX}
          {panY}
          imageSrc={lightboxMinimapSrc}
        />

        <div
          bind:this={transformEl}
          class="will-change-transform"
          style:transform-origin="0 0"
          style:transform="translate(0px, 0px) scale(1)"
        >
          <img
            bind:this={lightboxImgEl}
            class={cn(
              'h-auto max-h-screen w-auto max-w-[100vw] select-none object-contain transition-opacity duration-300 ease-out [-webkit-user-drag:none]',
              lightboxImageVisible ? 'opacity-100' : 'opacity-0',
            )}
            src={lightboxImgSrc}
            alt={item.title}
            draggable="false"
            decoding="async"
            onload={(e) => {
              const el = e.currentTarget;
              if (el instanceof HTMLImageElement) {
                imageSize = { w: el.offsetWidth, h: el.offsetHeight };
              }
              hardClampCurrent();
              applyTransform();
              lightboxImageVisible = true;
            }}
            {@attach (node) => {
              const el = node as HTMLImageElement;
              if (el.complete && el.naturalWidth > 0) {
                queueMicrotask(() => {
                  lightboxImageVisible = true;
                  if (el instanceof HTMLImageElement) {
                    imageSize = { w: el.offsetWidth, h: el.offsetHeight };
                  }
                  hardClampCurrent();
                  applyTransform();
                });
              }
            }}
            ondblclick={(e) => {
              e.preventDefault();
              animateResetView();
            }}
          />
        </div>
      </div>
    </div>
  </div>
{/if}
