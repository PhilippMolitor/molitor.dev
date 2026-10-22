<script lang="ts">
import { cn } from '#lib/utils/ui.js';

// depending on aspect ratio, this is the size of the longer edge
const MAX_EDGE_PX = 200;

let {
  viewportWidth: vw,
  viewportHeight: vh,
  imageWidth: iw,
  imageHeight: ih,
  scale,
  panX,
  panY,
  imageSrc,
  class: className,
}: {
  viewportWidth: number;
  viewportHeight: number;
  imageWidth: number;
  imageHeight: number;
  scale: number;
  panX: number;
  panY: number;
  imageSrc: string;
  class?: string;
} = $props();

const ready = $derived(vw > 0 && vh > 0 && iw > 0 && ih > 0);

const region = $derived.by(() => {
  if (!ready) return null;
  const x0 = Math.max(0, -panX / scale);
  const x1 = Math.min(iw, (vw - panX) / scale);
  const y0 = Math.max(0, -panY / scale);
  const y1 = Math.min(ih, (vh - panY) / scale);
  if (x1 <= x0 + 1e-6 || y1 <= y0 + 1e-6) return null;
  return { x0, y0, x1, y1 };
});

const layout = $derived.by(() => {
  if (!ready || !region) return null;

  const long = Math.max(vw, vh);
  const k = MAX_EDGE_PX / long;
  const boxW = vw * k;
  const boxH = vh * k;
  const sMap = Math.min(Math.max(0, boxW) / iw, Math.max(0, boxH) / ih);

  return {
    boxW: vw * k,
    boxH: vh * k,
    sMap,
    imgW: iw * sMap,
    imgH: ih * sMap,
    left: region.x0 * sMap,
    top: region.y0 * sMap,
    width: (region.x1 - region.x0) * sMap,
    height: (region.y1 - region.y0) * sMap,
  };
});
</script>

{#if ready && region && layout}
  <div
    class={cn(
      'pointer-events-none select-none rounded-md border border-white/20 bg-black/40 shadow-lg backdrop-blur-sm',
      className,
    )}
    style:width="{layout.boxW}px"
    style:height="{layout.boxH}px"
    aria-hidden="true"
  >
    <div
      class="flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit] p-1.5"
    >
      <div class="relative" style:width="{layout.imgW}px" style:height="{layout.imgH}px">
        <img
          class="absolute inset-0 h-full w-full object-fill opacity-35"
          src={imageSrc}
          alt=""
          draggable="false"
        />
        <div
          class="pointer-events-none absolute box-border rounded-[1px] border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
          style:left="{layout.left}px"
          style:top="{layout.top}px"
          style:width="{layout.width}px"
          style:height="{layout.height}px"
        ></div>
      </div>
    </div>
  </div>
{/if}
