<script lang="ts">
import { cn } from '#lib/utils/ui.js';

let {
  class: className,
  firstName,
  lastName,
}: {
  firstName: string;
  lastName: string;
  class?: string;
} = $props();

let rootEl = $state<HTMLElement | null>(null);
let chromaMx = $state(0);
let chromaMy = $state(0);

let reduceMotion = $state(false);

$effect(() => {
  if (typeof window === 'undefined') return;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  reduceMotion = mq.matches;
  const onChange = () => {
    reduceMotion = mq.matches;
    if (mq.matches) {
      chromaMx = 0;
      chromaMy = 0;
    }
  };
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
});

$effect(() => {
  if (typeof window === 'undefined' || reduceMotion || !rootEl) return;

  let tx = 0;
  let ty = 0;
  let sx = 0;
  let sy = 0;
  let rafId = 0;
  let ticking = false;

  const smooth = 0.16;

  function tick() {
    sx += (tx - sx) * smooth;
    sy += (ty - sy) * smooth;
    chromaMx = sx;
    chromaMy = sy;
    if (Math.abs(tx - sx) > 0.0015 || Math.abs(ty - sy) > 0.0015) {
      rafId = requestAnimationFrame(tick);
    } else {
      ticking = false;
      chromaMx = tx;
      chromaMy = ty;
    }
  }

  function queueTick() {
    if (!ticking) {
      ticking = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  function onPointerMove(e: PointerEvent) {
    const el = rootEl;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    queueTick();
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true });

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    cancelAnimationFrame(rafId);
    ticking = false;
    chromaMx = 0;
    chromaMy = 0;
  };
});
</script>

<style>
/* Stagger slides the rows outward; on narrow screens it exceeds padding and clips. */
.hero-root {
  --name-shift: 0;
}

@media (min-width: 768px) {
  .hero-root {
    --name-shift: clamp(1.75rem, 9vw, 4.25rem);
  }
}

.hero-chrome {
  z-index: 0;
  -webkit-text-fill-color: transparent;
  -webkit-text-stroke-width: 0.85px;
}

@media (min-width: 768px) {
  .hero-chrome {
    -webkit-text-stroke-width: 1px;
  }
}

.hero-chrome-a {
  -webkit-text-stroke-color: oklch(0.78 0.14 195 / 0.55);
  transform: translate(
    calc(3px + var(--chroma-mx, 0) * 4px),
    calc(-2.5px + var(--chroma-my, 0) * -3px)
  );
}

.hero-chrome-b {
  -webkit-text-stroke-color: oklch(0.74 0.13 305 / 0.45);
  transform: translate(
    calc(-3px + var(--chroma-mx, 0) * -4px),
    calc(2.5px + var(--chroma-my, 0) * 3px)
  );
}

.hero-chrome-c {
  -webkit-text-stroke-color: oklch(0.8 0.11 95 / 0.38);
  transform: translate(
    calc(2.5px + var(--chroma-mx, 0) * 3px),
    calc(3px + var(--chroma-my, 0) * 3.5px)
  );
}

.hero-chrome-d {
  -webkit-text-stroke-color: oklch(0.72 0.12 255 / 0.42);
  transform: translate(
    calc(-2.5px + var(--chroma-mx, 0) * -3px),
    calc(-3px + var(--chroma-my, 0) * -3.5px)
  );
}

@media (prefers-reduced-motion: reduce) {
  .hero-first-row {
    transform: translateX(calc(-1 * var(--name-shift)));
  }

  .hero-last-row {
    transform: translateX(var(--name-shift));
  }

  .hero-chrome-a {
    transform: translate(3px, -2.5px);
  }

  .hero-chrome-b {
    transform: translate(-3px, 2.5px);
  }

  .hero-chrome-c {
    transform: translate(2.5px, 3px);
  }

  .hero-chrome-d {
    transform: translate(-2.5px, -3px);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .hero-glow {
    animation: hero-glow-pulse 5s ease-in-out 0.5s infinite alternate;
  }

  .hero-first-row {
    animation: hero-first-slide-in 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
  }

  .hero-last-row {
    animation: hero-last-slide-in 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.32s both;
  }
}

@keyframes hero-first-slide-in {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(calc(-1 * var(--name-shift)));
  }
}

@keyframes hero-last-slide-in {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(var(--name-shift));
  }
}

@keyframes hero-glow-pulse {
  from {
    opacity: 0.45;
    transform: translateY(-50%) scale(0.92);
  }
  to {
    opacity: 0.85;
    transform: translateY(-50%) scale(1.06);
  }
}
</style>

<h1
  bind:this={rootEl}
  class={cn(
    'hero-root relative isolate m-0 max-w-2xl overflow-visible',
    'text-6xl font-black leading-[0.92] tracking-tight md:text-9xl md:leading-[0.88]',
    className,
  )}
  style:--chroma-mx={chromaMx}
  style:--chroma-my={chromaMy}
>
  <span class="sr-only">{firstName} {lastName}</span>

  <span
    class="hero-glow pointer-events-none absolute -left-6 top-1/2 z-0 h-[min(55vw,14rem)] w-[min(55vw,14rem)] -translate-y-1/2 rounded-full bg-cyan-400/25 blur-3xl md:h-56 md:w-56"
    aria-hidden="true"
  ></span>

  <span class="hero-float-inner relative z-10 block overflow-visible">
    <span class="hero-first hero-first-row mb-1 block md:mb-1.5" aria-hidden="true">
      <span class="hero-line hero-line-first relative inline-block">
        <span
          class="hero-chrome hero-chrome-a pointer-events-none absolute left-0 top-0 select-none"
        >
          {firstName}
        </span>
        <span
          class="hero-chrome hero-chrome-b pointer-events-none absolute left-0 top-0 select-none"
        >
          {firstName}
        </span>
        <span
          class="hero-chrome hero-chrome-c pointer-events-none absolute left-0 top-0 select-none"
        >
          {firstName}
        </span>
        <span
          class="hero-chrome hero-chrome-d pointer-events-none absolute left-0 top-0 select-none"
        >
          {firstName}
        </span>
        <span
          class="hero-fill-first relative z-10 inline-block bg-linear-to-br from-white via-white to-cyan-100/90 bg-clip-text text-transparent"
        >
          {firstName}
        </span>
      </span>
    </span>

    <span class="hero-last-shell hero-last-row relative mt-0.5 block md:mt-1" aria-hidden="true">
      <span class="hero-line hero-line-last relative inline-block">
        <span
          class="hero-chrome hero-chrome-a pointer-events-none absolute left-0 top-0 select-none"
        >
          {lastName}
        </span>
        <span
          class="hero-chrome hero-chrome-b pointer-events-none absolute left-0 top-0 select-none"
        >
          {lastName}
        </span>
        <span
          class="hero-chrome hero-chrome-c pointer-events-none absolute left-0 top-0 select-none"
        >
          {lastName}
        </span>
        <span
          class="hero-chrome hero-chrome-d pointer-events-none absolute left-0 top-0 select-none"
        >
          {lastName}
        </span>
        <span
          class="hero-fill-last relative z-10 inline-block bg-linear-to-r from-white via-cyan-50 to-teal-100/90 bg-clip-text text-transparent"
        >
          {lastName}
        </span>
      </span>
    </span>
  </span>
</h1>
