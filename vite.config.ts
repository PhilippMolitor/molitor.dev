import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import devtoolsJson from 'vite-plugin-devtools-json';

import { textImage } from './vite-plugin-text-image';

export default defineConfig(() => {
  return {
    /** Avoid reload loops: text-image writes PNGs under static/ during transform. */
    server: {
      watch: {
        ignored: ['**/static/text-images/**'],
      },
    },
    plugins: [
      textImage(),
      sveltekit(),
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
