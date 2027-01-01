<script setup lang="ts">
import { computed } from 'vue'
import { tagStyle } from '../composables/colors'

const props = withDefaults(defineProps<{
  tags: Array<{ name: string; count: number }>
  activeTag?: string
}>(), { activeTag: '' })

defineEmits<{ select: [tag: string] }>()
const maximum = computed(() => Math.max(1, ...props.tags.map(tag => tag.count)))

function cloudStyle(tag: { name: string; count: number }) {
  const weight = tag.count / maximum.value
  return { ...tagStyle(tag.name), fontSize: (12 + Math.round(weight * 4)) + 'px', fontWeight: weight > 0.6 ? 650 : 500 }
}
</script>

<template>
  <div class="tag-cloud" aria-label="按标签筛选应用">
    <button v-for="tag in tags" :key="tag.name" type="button" class="cloud-tag" :class="{ 'is-active': activeTag === tag.name }" :style="cloudStyle(tag)" :aria-pressed="activeTag === tag.name" :title="tag.name + ' · ' + tag.count + ' 款应用'" @click="$emit('select', tag.name)">
      <span class="tag-hash">#</span>{{ tag.name }}<span class="tag-count">{{ tag.count }}</span>
    </button>
    <p v-if="!tags.length" class="empty-tags">好工具还在整理中</p>
  </div>
</template>

<style scoped>
.tag-cloud { display: flex; align-items: baseline; flex-wrap: wrap; gap: 10px 8px; }
.cloud-tag { display: inline-flex; align-items: baseline; gap: 4px; max-width: 100%; padding: 6px 10px; border: 1px solid var(--tag-border); border-radius: 8px; background: var(--tag-soft); color: var(--tag-ink); font-family: inherit; line-height: 1.5; cursor: pointer; transition: border-color .2s, background .2s, box-shadow .2s, transform .2s; }
.cloud-tag:hover, .cloud-tag.is-active { border-color: var(--tag-color); background: var(--tag-hover); box-shadow: 0 3px 10px var(--tag-glow); transform: translateY(-1px); }
.cloud-tag.is-active { box-shadow: 0 0 0 2px var(--tag-glow); }
.cloud-tag:focus-visible { outline: 2px solid var(--tag-ink); outline-offset: 3px; }
.tag-hash { font-size: .9em; margin-right: 1px; }
.tag-count { font-size: 10px; font-weight: 500; margin-left: 3px; }
.empty-tags { font-size: 13px; color: var(--app-text-secondary, #69736d); }
.dark .cloud-tag { color: var(--tag-dark-ink); background: var(--tag-dark-soft); border-color: var(--tag-dark-border); }
.dark .cloud-tag:hover, .dark .cloud-tag.is-active { background: var(--tag-dark-hover); border-color: var(--tag-color); }
.dark .cloud-tag:focus-visible { outline-color: var(--tag-dark-ink); }
@media (prefers-reduced-motion: reduce) { .cloud-tag { transition: none; transform: none; } }
</style>
