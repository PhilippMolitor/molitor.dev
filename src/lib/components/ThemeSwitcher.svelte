<script lang="ts">
import { onMount } from 'svelte';

import MonitorIcon from '@lucide/svelte/icons/monitor';
import MoonIcon from '@lucide/svelte/icons/moon';
import SunIcon from '@lucide/svelte/icons/sun';

import SegmentedControl, {
  type SegmentedControlItem,
} from '#lib/components/SegmentedControl.svelte';

type Theme = 'light' | 'dark' | 'system';

const THEME_SEGMENTS: readonly SegmentedControlItem<Theme>[] = [
  { value: 'light', icon: SunIcon, label: 'Light theme', title: 'Light theme' },
  { value: 'dark', icon: MoonIcon, label: 'Dark theme', title: 'Dark theme' },
  {
    value: 'system',
    icon: MonitorIcon,
    label: 'System theme',
    title: 'System theme (follows OS preference)',
  },
];

let theme = $state<Theme>('system');

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(newTheme: Theme) {
  if (typeof window === 'undefined') return;

  const html = document.documentElement;
  html.classList.remove('light', 'dark');

  if (newTheme === 'system') {
    html.classList.add(getSystemTheme());
  } else {
    html.classList.add(newTheme);
  }
}

function setTheme(newTheme: Theme) {
  theme = newTheme;
  applyTheme(newTheme);

  if (typeof window !== 'undefined') {
    localStorage.setItem('theme', newTheme);
  }
}

onMount(() => {
  if (typeof window === 'undefined') return;

  const savedTheme = localStorage.getItem('theme') as Theme | null;
  theme = savedTheme && ['light', 'dark', 'system'].includes(savedTheme) ? savedTheme : 'system';
  applyTheme(theme);

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const handleChange = () => {
    if (theme === 'system') {
      applyTheme('system');
    }
  };
  mediaQuery.addEventListener('change', handleChange);

  return () => {
    mediaQuery.removeEventListener('change', handleChange);
  };
});
</script>

<SegmentedControl
  items={THEME_SEGMENTS}
  value={theme}
  ariaLabel="Theme"
  onChange={(next) => setTheme(next as Theme)}
/>
