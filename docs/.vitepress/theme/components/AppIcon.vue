<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{ icon?: string; title?: string; size?: number }>(), {
  icon: '', title: '', size: 40,
})
const failed = ref(false)
const src = computed(() => {
  const icon = props.icon.trim()
  if (!icon) return ''
  if (icon.startsWith('/')) return icon.startsWith('//') ? icon : withBase(icon)
  if (/^(?:https?:|data:)/i.test(icon)) return icon
  return withBase('/images/icons/' + icon + '.svg')
})
const monogram = computed(() => Array.from(props.title.trim())[0]?.toLocaleUpperCase() || '')
const dimensions = computed(() => ({
  width: props.size + 'px', height: props.size + 'px',
  minWidth: props.size + 'px', minHeight: props.size + 'px',
  maxWidth: props.size + 'px', maxHeight: props.size + 'px',
  fontSize: Math.round(props.size * .42) + 'px',
  borderRadius: Math.max(5, Math.round(props.size * .24)) + 'px',
}))
watch(src, () => { failed.value = false })
</script>

<template>
  <img v-if="src && !failed" class="app-icon-image" :src="src" alt="" :width="size" :height="size" :style="dimensions" decoding="async" @error="failed = true" />
  <span v-else class="app-icon-fallback" :style="dimensions" aria-hidden="true">
    <span v-if="monogram">{{ monogram }}</span>
    <svg v-else viewBox="0 0 24 24" :width="Math.round(size * .5)" :height="Math.round(size * .5)" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
  </span>
</template>

<style scoped>
.app-icon-image { display: block; flex-shrink: 0; object-fit: contain; }
.app-icon-fallback { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; overflow: hidden; background: var(--app-green-soft, #eaf3ed); color: var(--app-green, #287a57); font-family: inherit; font-weight: 600; line-height: 1; }
</style>
