<script lang="ts">
import { m } from '$lib/i18n/messages';
</script>

<style>
@keyframes gradient-x {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-gradient-x {
  animation: gradient-x 8s ease infinite;
}

.animate-fade-in-up {
  animation: fade-in-up 0.8s ease-out forwards;
}
</style>

<div
  class="min-h-screen flex items-center justify-center bg-linear-to-br from-background via-background to-muted/30 relative"
>
  <!-- Animated background elements -->
  <div class="absolute inset-0 overflow-hidden opacity-30">
    <div
      class="absolute -top-1/2 -left-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse"
    ></div>
    <div
      class="absolute -bottom-1/2 -right-1/2 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse"
      style="animation-delay: 1s;"
    ></div>
  </div>

  <!-- Main content -->
  <div class="relative z-10 text-center px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
    <!-- Logo/Brand name with animation -->
    <div class="mb-8 animate-fade-in-up">
      <h1 class="p-4 text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight">
        <span
          class="p-4 bg-linear-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-x bg-size-[200%_auto]"
        >
          {m.common__title()}
        </span>
      </h1>
    </div>

    <!-- Coming soon text -->
    <div class="mb-6 animate-fade-in-up" style="animation-delay: 0.2s;">
      <h2 class="text-2xl sm:text-3xl md:text-4xl font-semibold text-foreground/90 mb-4">
        {m.coming_soon__subtitle()}
      </h2>
      <p class="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
        {m.coming_soon__description()}
      </p>
    </div>

    <!-- Socials -->
    <div class="mt-12 animate-fade-in-up" style="animation-delay: 0.4s;">
      <div class="flex justify-center gap-4">
        <a
          href={m.common__socials_github_url()}
          target="_blank"
          class="text-muted-foreground hover:text-primary transition-colors"
        >
          <span class="sr-only">{m.common__socials_github()}</span>
          <svg class="size-8" fill="currentColor" viewBox="0 0 24 24">
            <path
              fill-rule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              clip-rule="evenodd"
            ></path>
          </svg>
        </a>
      </div>
    </div>
  </div>
</div>
