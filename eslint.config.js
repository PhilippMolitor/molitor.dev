import { fileURLToPath } from 'node:url';

import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import { loadConfig } from '@sveltejs/load-config';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import importPlugin from 'eslint-plugin-import';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

const svelteConfig = (await loadConfig('./', { traverse: false }))?.config;

const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url));

export default defineConfig(
  includeIgnoreFile(gitignorePath),
  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  prettier,
  ...svelte.configs.prettier,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-undef': 'off',
    },
  },
  // svelte base config
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
        svelteConfig,
      },
    },
    rules: {
      'svelte/no-navigation-without-resolve': [
        'error',
        {
          ignoreGoto: false,
          ignoreLinks: true,
          ignorePushState: false,
          ignoreReplaceState: false,
        },
      ],
    },
  },
  // import sorting
  {
    files: ['**/*.ts', '**/*.js', '**/*.svelte'],
    plugins: { simpleImportSort, import: importPlugin },
    languageOptions: {
      parserOptions: {
        sourceType: 'module',
        ecmaVersion: 'latest',
      },
    },
    rules: {
      'import/first': 'error',
      'import/newline-after-import': 'error',
      'import/no-duplicates': 'error',
      'simpleImportSort/imports': [
        'error',
        {
          groups: [
            ['^node:'],
            ['^svelte($|/)', '^\\$app($|/)'],
            ['^#lib/assets/'],
            ['^#lib/utils/ui', '^@lucide/svelte($|/)'],
            ['^#lib/i18n'],
            ['^@?\\w', '^\\w'],
            ['^#lib/components/'],
            ['^#lib/'],
            ['^\\.\\./', '^\\./', '^/'],
            ['\\.css$'],
          ],
        },
      ],
      'simpleImportSort/exports': 'error',
    },
  },
  {
    ignores: ['src/lib/i18n/**'],
  },
);
