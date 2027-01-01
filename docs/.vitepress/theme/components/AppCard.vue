<script setup lang="ts">
import { withBase } from 'vitepress'
import { ref, watch } from 'vue'
import type { AppInfo } from '../data/apps.data'
import { useFavorites } from '../composables/useFavorites'
import { colorForKey, tagStyle } from '../composables/colors'
import Icon from './Icon.vue'
import AppIcon from './AppIcon.vue'
const props = defineProps<{ app: AppInfo; compact?: boolean }>()
const coverFailed = ref(false)
watch(() => props.app.cover, () => { coverFailed.value = false })
const emit = defineEmits<{ tag: [tag: string] }>()
const { has, toggle } = useFavorites()
</script>

<template>
  <article class="app-card" :class="{ compact }" :style="{ '--card-accent': colorForKey(app.id) }">
    <a :href="withBase(app.url)" class="app-card-cover" tabindex="-1" aria-hidden="true">
      <img v-if="app.cover && !coverFailed" :src="withBase(app.cover)" :alt="`${app.title} 应用封面`" loading="lazy" width="640" height="360" @error="coverFailed = true" />
      <div v-else class="cover-fallback" :style="{ background: app.accent }">{{ app.title.slice(0, 1) }}</div>
      <span v-if="app.featured" class="editor-pick"><Icon name="sparkles" :size="11" /> {{ app.featuredLabel }}</span>
      <span class="cover-app-icon"><AppIcon :icon="app.icon" :title="app.title" :size="28" /></span>
    </a>
    <button class="save-app" :class="{ saved: has(app.id) }" :aria-label="`${has(app.id) ? '取消收藏' : '收藏'} ${app.title}`" :aria-pressed="has(app.id)" @click="toggle(app.id)"><Icon name="heart" :size="16" /></button>
    <div class="app-card-body">
      <div class="app-card-heading">
        <h3><a :href="withBase(app.url)">{{ app.title }}<Icon name="arrow-up-right" :size="15" /></a></h3>
        <span class="app-license" :class="{ opensource: app.license === '开源' }">{{ app.license }}</span>
      </div>
      <p class="app-description">{{ app.description }}</p>
      <div class="app-tags"><button v-for="tag in app.tags.slice(0, 2)" :key="tag" :style="tagStyle(tag)" @click="emit('tag', tag)"># {{ tag }}</button></div>
      <div class="app-card-meta"><span>{{ app.category }}</span><span class="app-platforms"><span v-for="platform in app.platforms.slice(0, 3)" :key="platform">{{ platform }}</span></span></div>
    </div>
  </article>
</template>

<style scoped>
.app-card { position: relative; isolation: isolate; min-width: 0; background: var(--app-surface); border: 1px solid var(--app-line); border-radius: 17px; box-shadow: 0 4px 15px #34377505; transition: transform .3s,box-shadow .3s,border-color .3s; }
.app-card::before { position: absolute; z-index: -1; inset: 0; border-radius: inherit; background: linear-gradient(135deg,color-mix(in srgb,var(--card-accent) 7%,transparent),color-mix(in srgb,var(--app-pink) 5%,transparent)); opacity: 0; transition: opacity .3s; content: ''; pointer-events: none; }
.app-card:hover,.app-card:focus-within { transform: translateY(-5px); border-color: color-mix(in srgb,var(--card-accent) 42%,var(--app-line)); box-shadow: 0 12px 25px color-mix(in srgb,var(--card-accent) 16%,transparent); }
.app-card:hover::before,.app-card:focus-within::before { opacity: 1; }
.app-card-cover { position: relative; display: block; aspect-ratio: 640/350; overflow: hidden; border-radius: 16px 16px 0 0; background: var(--app-soft); }
.app-card-cover>img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .55s cubic-bezier(.2,.7,.3,1); }
.app-card:hover .app-card-cover>img,.app-card:focus-within .app-card-cover>img { transform: scale(1.04); }
.cover-fallback { height: 100%; display: grid; place-items: center; font-size: 70px; color: white; background-image: radial-gradient(circle at 80% 20%,#ffffff38,transparent 60%); }
.cover-app-icon { position: absolute; bottom: 11px; left: 12px; display: grid; place-items: center; width: 40px; height: 40px; border: 2px solid #ffffffcc; border-radius: 13px; background: #ffffffed; color: var(--card-accent); box-shadow: 0 3px 10px #17112b16; transition: transform .4s cubic-bezier(.175,.885,.32,1.275),box-shadow .3s,border-color .3s; }
.app-card:hover .cover-app-icon,.app-card:focus-within .cover-app-icon { transform: scale(1.15) rotate(5deg); border-color: color-mix(in srgb,var(--card-accent) 60%,#fff); box-shadow: 0 6px 15px color-mix(in srgb,var(--card-accent) 25%,transparent); }
.editor-pick { position: absolute; top: 12px; left: 12px; display: flex; gap: 4px; align-items: center; padding: 5px 8px; border: 1px solid #ffffff88; background: #fffffff0; color: #4b65a1; font-size: 10px; font-weight: 650; border-radius: 7px; backdrop-filter: blur(6px); }
.save-app { position: absolute; right: 10px; top: 10px; width: 30px; height: 30px; border-radius: 9px; background: #fffffff0; color: #6b7690; display: grid; place-items: center; z-index: 2; transition: background .2s,color .2s,transform .2s; border: 1px solid #ffffffbb; }
.save-app:hover,.save-app.saved { background: var(--app-brand-pink); color: #482c3c; border-color: var(--app-brand-pink); }
.save-app:hover { transform: scale(1.08); }
.save-app.saved :deep(svg) { fill: currentColor; }
.app-card-body { padding: 18px 18px 0; }
.app-card-heading { display: flex; align-items: center; gap: 6px; justify-content: space-between; }
.app-card h3 { margin: 0; min-width: 0; font-size: 16px; font-weight: 650; letter-spacing: -.3px; line-height: 1.4; }
.app-card h3 a { display: flex; align-items: center; gap: 6px; color: var(--app-text); }
.app-card h3 svg { opacity: 0; color: var(--app-primary-ink); transform: translate(-3px,3px); transition: opacity .25s,transform .25s; }
.app-card:hover h3 svg,.app-card:focus-within h3 svg { opacity: 1; transform: translate(0,0); }
.app-license { font-size: 10px; color: var(--app-muted); border: 1px solid var(--app-line); border-radius: 5px; padding: 2px 5px; white-space: nowrap; }
.app-license.opensource { color: #087d53; border-color: #b8ebd5; background: #e7fbf2; }
.app-description { font-size: 12px; line-height: 1.8; color: var(--app-muted); margin: 10px 0 12px; min-height: 43px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.app-tags { display: flex; flex-wrap: wrap; gap: 6px; min-height: 22px; margin-bottom: 14px; }
.app-tags button { font-size: 10px; font-weight: 550; color: var(--tag-ink); border: 1px solid var(--tag-border); border-radius: 6px; padding: 3px 7px; background: var(--tag-soft); transition: background .2s,border-color .2s,transform .2s; }
.app-tags button:hover { background: var(--tag-hover); border-color: var(--tag-color); transform: translateY(-1px); }
.app-tags button:focus-visible { outline-color: var(--tag-color); outline-offset: 2px; }
.app-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--app-line); padding: 12px 0; font-size: 10px; color: var(--app-faint); }
.app-platforms { display: flex; gap: 6px; font-size: 9px; }
.app-platforms span+span:before { content: '·'; margin-right: 6px; }
.compact { display: grid; grid-template-columns: 185px 1fr; }
.compact .app-card-cover { height: 100%; aspect-ratio: auto; border-radius: 16px 0 0 16px; }
.compact .app-card-body { padding-top: 18px; }
.compact .save-app { top: auto; bottom: 11px; right: 11px; }
.compact .app-description { min-height: unset; }
.compact .app-card-meta { padding-right: 28px; }
.dark .app-tags button { color: var(--tag-dark-ink); background: var(--tag-dark-soft); border-color: var(--tag-dark-border); }
.dark .app-tags button:hover { background: var(--tag-dark-hover); border-color: var(--tag-color); }
.dark .app-license.opensource { color: #7ee9b9; background: #17392e; border-color: #276449; }
@media(max-width:600px) { .compact { grid-template-columns: 115px 1fr; } .compact .app-card-body { padding: 12px 12px 0; } .compact .app-tags { margin-bottom: 8px; } .compact .editor-pick { display: none; } .app-card h3 { font-size: 15px; } .app-platforms { gap: 3px; font-size: 8px; } .compact .cover-app-icon { bottom: 10px; left: 9px; width: 33px; height: 33px; } .compact .cover-app-icon :deep(img) { width: 23px !important; height: 23px !important; min-width: 23px !important; min-height: 23px !important; } }
@media(prefers-reduced-motion:reduce) { .app-card,.app-card::before,.app-card-cover>img,.cover-app-icon,.app-card h3 svg,.save-app,.app-tags button { transition: none; } .app-card:hover,.app-card:focus-within,.app-card:hover .cover-app-icon,.app-card:focus-within .cover-app-icon,.app-card:hover .app-card-cover>img,.app-card:focus-within .app-card-cover>img { transform: none; } }
</style>
