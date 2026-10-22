<script lang="ts">
import HeroImage from '#lib/assets/photography/DSCF1692.jpeg';

import { m } from '#lib/i18n/messages.js';

import HeroAnimatedName from '#lib/components/portfolio/HeroAnimatedName.svelte';
import HeroTaglineWords from '#lib/components/portfolio/HeroTaglineWords.svelte';
import ParallaxHeroBackground from '#lib/components/portfolio/ParallaxHeroBackground.svelte';
import SafeArea from '#lib/components/portfolio/SafeArea.svelte';
</script>

<svelte:head>
  <title>{m.meta__title({ title: '' })}</title>
</svelte:head>

<section id="about" class="relative h-svh w-full">
  <ParallaxHeroBackground src={HeroImage} alt="Phil standing on a metro platform" />

  <div class="pointer-events-none absolute inset-0 bg-black/45"></div>

  <SafeArea mobileNavHeight="8.5rem" desktopNavHeight="5rem" marginRatio={0.1}>
    <div class="container mx-auto px-4">
      <div class="mb-6 space-y-4">
        <HeroAnimatedName firstName="Phil" lastName="Molitor" class="mb-4" />
        <HeroTaglineWords
          words={[
            m.page_home__hero_role_1(),
            m.page_home__hero_role_2(),
            m.page_home__hero_role_3(),
          ]}
        />
      </div>

      <div
        class="max-w-2xl rounded-2xl border border-white/10 bg-black/25 p-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)] backdrop-blur-md md:p-6"
      >
        <div class="flex gap-4 md:gap-5">
          <div
            class="w-1 shrink-0 rounded-full bg-linear-to-b from-cyan-300/85 via-cyan-400/35 to-teal-600/25"
            aria-hidden="true"
          ></div>
          <div class="min-w-0 space-y-4">
            <p
              class="text-pretty text-lg font-medium leading-relaxed text-white [text-shadow:0_1px_24px_rgba(0,0,0,0.35)] md:text-xl"
            >
              I'm a software engineer with a passion for web apps and GenAI enhancements.
            </p>
            <p
              class="text-pretty border-t border-white/10 pt-4 text-base leading-relaxed text-white/78 md:text-lg"
            >
              My private projects revolve around 3D printing, electronics and mechanical design — I
              learn every skill I need to realize my ideas by myself.
            </p>
          </div>
        </div>
      </div>
    </div>
  </SafeArea>
</section>
