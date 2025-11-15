import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import devtoolsJson from 'vite-plugin-devtools-json';

export default defineConfig(() => {
  return {
    plugins: [
      sveltekit(),
      devtoolsJson(),
      tailwindcss(),
      paraglideVitePlugin({ project: './project.inlang', outdir: './src/lib/i18n' }),
    ],
    resolve: {
      alias: {
        '@plausible-analytics/tracker': '@plausible-analytics/tracker/plausible.js',
      },
    },
  };
});
