<script setup lang="ts">
withDefaults(defineProps<{ name: string; size?: number | string }>(), { size: 20 })

const paths: Record<string, string[]> = {
  search: ['m21 21-4.35-4.35', 'M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z'],
  grid: ['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  list: ['M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],
  'arrow-right': ['M4 12h16m-6-6 6 6-6 6'],
  'arrow-left': ['M20 12H4m6-6-6 6 6 6'],
  'arrow-up-right': ['M6 18 18 6M6 6h12v12'],
  download: ['M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4'],
  'chevron-down': ['m6 9 6 6 6-6'],
  'chevron-right': ['m9 6 6 6-6 6'],
  sun: ['M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z', 'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41'],
  moon: ['M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z'],
  command: ['M9 7V4.5A2.5 2.5 0 1 0 6.5 7H17.5A2.5 2.5 0 1 0 15 4.5V19.5A2.5 2.5 0 1 0 17.5 17H6.5A2.5 2.5 0 1 0 9 19.5V7Z'],
  close: ['m6 6 12 12M6 18 18 6'],
  menu: ['M4 6h16M4 12h16M4 18h16'],
  check: ['m5 12 4 4L19 6'],
  copy: ['M9 9h12v12H9zM15 9V3H3v12h6'],
  external: ['M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5'],
  tag: ['m20.6 13.4-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z', 'M7 7h.01'],
  heart: ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z'],
  code: ['m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18'],
  sparkles: ['m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3Z', 'M20 2v4m-2-2h4M3 18v4m-2-2h4'],
  bolt: ['m13 2-9 12h7l-1 8 10-13h-8l1-7Z'],
  monitor: ['M4 3h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM8 21h8m-4-4v4'],
  apple: ['M16.5 2c-.9 0-2 .6-2.5 1.3-.6.8-1 1.7-.9 2.7 1 .1 2-.5 2.6-1.2.7-.8 1.1-1.8.8-2.8ZM19.3 15.9c-.5 1.2-.8 1.8-1.5 2.9-.9 1.3-2.2 2.9-3.7 2.2-1.3-.6-1.8-.6-3.2 0-1.5.7-2.8-.8-3.7-2.1-2.5-3.5-2.8-7.7-1.2-10 .9-1.6 2.4-2.4 3.8-2.4 1.3 0 2.2.7 3.2.7s1.9-.7 3.3-.7c1.3 0 2.6.7 3.5 1.8-3.1 1.7-2.6 6.3-.5 7.6Z'],
  globe: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3a17 17 0 0 1 0 18 17 17 0 0 1 0-18Z'],
  play: ['m8 5 12 7-12 7V5Z'],
  github: ['M9 19c-4 1.2-4-2-6-2.5M9 22v-3.5c0-1 .3-1.8.9-2.4-3.4-.4-6.9-1.7-6.9-7.3 0-1.6.6-2.9 1.6-4-.2-.4-.7-1.9.1-3.8 0 0 1.3-.4 4.1 1.5a14 14 0 0 1 7.4 0C19 .6 20.3 1 20.3 1c.8 1.9.3 3.4.1 3.8a5.7 5.7 0 0 1 1.6 4c0 5.6-3.5 6.9-6.9 7.3.6.6.9 1.4.9 2.4V22'],
  filter: ['M4 7h16M7 12h10m-7 5h4'],
  image: ['M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 16l5-5 5 5 3-3 5 5M9 7h.01'],
  book: ['M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15'],
  refresh: ['M20 7a8.5 8.5 0 0 0-14-2L3 8m0-5v5h5m-4 9a8.5 8.5 0 0 0 14 2l3-3m0 5v-5h-5'],
  maximize: ['M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5'],
  rss: ['M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9M5 19a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z'],
  folder: ['M3 7V4a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z'],
  home: ['m3 10 9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z'],
  'check-circle': ['M21 11v1a9 9 0 1 1-5.3-8.2M8 11l4 4L22 5'],
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="app-icon">
    <path v-for="(path, index) in (paths[name] || paths.grid)" :key="index" :d="path" />
  </svg>
</template>

<style scoped>
.app-icon { display: inline-block; flex-shrink: 0; vertical-align: middle; }
</style>
