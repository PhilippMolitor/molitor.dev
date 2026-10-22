import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import devtoolsJson from 'vite-plugin-devtools-json';

export default defineConfig(() => {
  return {
    plugins: [
      sveltekit({
        preprocess: vitePreprocess(),
        compilerOptions: { runes: true },
        adapter: adapter(),
        output: { bundleStrategy: 'split' },
      }),
      devtoolsJson(),
      tailwindcss(),
      paraglideVitePlugin({
        project: './project.inlang',
        outdir: './src/lib/i18n',
        strategy: ['preferredLanguage', 'localStorage', 'baseLocale'],
      }),
    ],
  };
});
