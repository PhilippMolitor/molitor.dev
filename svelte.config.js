import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  compilerOptions: {
    runes: true,
    sourcemap: true,
  },
  kit: {
    adapter: adapter({ strict: true }),
    output: { bundleStrategy: 'split' },
  },
};

export default config;
