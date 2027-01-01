<script setup lang="ts">
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { data as apps } from '../data/apps.data'
import { collections } from '../composables/catalog'
import HeroSpotlight from './HeroSpotlight.vue'
import CatalogBrowser from './CatalogBrowser.vue'
import DiscoverySidebar from './DiscoverySidebar.vue'
import Icon from './Icon.vue'
const props = withDefaults(defineProps<{ mode?: 'home' | 'catalog' | 'tags' | 'favorites' }>(), { mode: 'home' })
const catalog = ref<InstanceType<typeof CatalogBrowser> | null>(null)
function onTag(tag: string) {
  catalog.value?.selectTag(tag)
  document.getElementById('app-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
const headings = { home: '好应用，让每一天更顺手。', catalog: '为每一种需要，找到好工具。', tags: '顺着兴趣，发现更多可能。', favorites: '每一次心动，都值得收藏。' }
</script>

<template>
  <div class="home-page page-container">
    <div class="page-welcome"><p><Icon name="sparkles" :size="13" />{{ headings[mode] }}</p><span><span class="fresh-dot"></span> {{ apps.length }} 款精选应用，持续发现中</span></div>
    <div class="home-columns">
      <main id="main-content" class="home-main">
        <template v-if="mode === 'home'">
          <HeroSpotlight />
          <div class="quick-collections"><a v-for="item in collections" :key="item.id" :href="withBase(`/collections#${item.id}`)" :class="`quick-collection ${item.color}`"><span class="collection-symbol"><Icon :name="item.icon" :size="22" /></span><span class="quick-text"><strong>{{ item.label }}</strong><small>{{ item.id === 'productivity' ? '少一点忙碌，多一点高效' : item.id === 'creative' ? '让每一个灵感，都有着落' : '好用的工具，也可以很开放' }}</small></span><Icon name="arrow-up-right" class="collection-arrow" :size="14" /></a></div>
        </template>
        <!-- <div v-else class="catalog-page-intro"><span class="eyebrow">{{ mode === 'favorites' ? 'YOUR PERSONAL TOOLBOX' : 'EXPLORE THE POSSIBILITIES' }}</span><h1>{{ mode === 'favorites' ? '好工具，随时在手边。' : '下一款好应用，就在这里。' }}</h1><p>{{ mode === 'favorites' ? '用你喜欢的方式，积攒属于自己的数字工具箱。' : '不必在海量选择里迷路，从精选应用中找到适合你的那一款。' }}</p></div> -->
        <CatalogBrowser ref="catalog" :mode="props.mode" />
        <div class="end-note"><span></span><Icon name="sparkles" :size="12" />好工具不在多，顺手就很好<span></span></div>
      </main>
      <DiscoverySidebar @tag="onTag" />
    </div>
  </div>
</template>

<style scoped>
.home-page{padding-top:29px;padding-bottom:32px}.page-welcome{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}.page-welcome p{display:flex;align-items:center;gap:7px;color:var(--app-muted);font-size:11px;letter-spacing:.3px;margin:0}.page-welcome p svg{color:var(--app-green)}.page-welcome>span{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--app-faint)}.fresh-dot{width:5px;height:5px;background:#0acf83;border-radius:50%;box-shadow:0 0 0 3px #0acf831a}.home-columns{display:grid;grid-template-columns:minmax(0,1fr) 278px;align-items:start;gap:25px}.home-main{min-width:0}.quick-collections{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:19px 0 35px}.quick-collection{position:relative;display:flex;align-items:center;gap:11px;border:1px solid;border-radius:11px;padding:18px 14px;min-width:0;transition:transform .2s,box-shadow .2s}.quick-collection:hover{transform:translateY(-3px);box-shadow:0 5px 10px #00000005}.quick-collection.green{background:var(--app-primary-soft);border-color:color-mix(in srgb,var(--app-brand-blue,#8fabf5) 40%,var(--app-line));color:var(--app-primary-ink)}.quick-collection.peach{background:var(--app-accent-soft);border-color:color-mix(in srgb,var(--app-brand-pink,#e88dae) 40%,var(--app-line));color:var(--app-accent-ink)}.quick-collection.lavender{background:linear-gradient(115deg,var(--app-primary-soft),var(--app-accent-soft));border-color:color-mix(in srgb,var(--app-brand-blue,#8fabf5) 25%,var(--app-line));color:var(--app-primary-ink)}.collection-symbol{width:35px;height:35px;display:grid;place-items:center;border-radius:9px;background:#ffffff88;flex-shrink:0}.quick-text{display:flex;flex-direction:column;gap:7px;min-width:0}.quick-text strong{font-size:12px;font-weight:600;white-space:nowrap}.quick-text small{font-size:9px;opacity:.68;white-space:nowrap;letter-spacing:-.2px}.collection-arrow{margin-left:auto;align-self:flex-start;flex-shrink:0;opacity:.65}.end-note{display:flex;align-items:center;justify-content:center;gap:10px;color:var(--app-faint);font-size:10px;letter-spacing:1px;margin-top:40px}.end-note>span{height:1px;width:30px;background:var(--app-line)}.end-note>svg{color:var(--app-pink)}.catalog-page-intro{padding:34px 32px;margin-bottom:32px;border:1px solid var(--app-line);border-radius:14px;background:var(--app-surface)}.eyebrow{font-size:9px;letter-spacing:1.9px;color:var(--app-green);font-weight:600}.catalog-page-intro h1{font-size:30px;font-weight:600;letter-spacing:-1px;margin:14px 0}.catalog-page-intro p{font-size:12px;line-height:1.8;color:var(--app-muted);margin:0}.dark .collection-symbol{background:#ffffff09}@media(min-width:1500px){.home-columns{grid-template-columns:minmax(0,1fr) 290px;gap:28px}}@media(max-width:1150px){.home-columns{grid-template-columns:minmax(0,1fr) 252px;gap:20px}.quick-collections{gap:10px}.quick-collection{padding:17px 10px;gap:8px}.quick-text small{font-size:8px}.collection-arrow{display:none}}@media(max-width:1000px){.quick-text small{display:none}.quick-collection{padding:17px 12px}.collection-symbol{width:29px;height:29px}.quick-text strong{font-size:11px}.home-columns{grid-template-columns:minmax(0,1fr) 235px}}@media(max-width:850px){.home-columns{grid-template-columns:1fr;gap:35px}.quick-text small{display:block;font-size:9px}.quick-collection{padding:17px 15px}.quick-text strong{font-size:12px}}@media(max-width:600px){.home-page{padding-top:20px}.page-welcome{margin-bottom:17px}.page-welcome>span{display:none}.quick-collections{gap:8px;margin:14px 0 29px}.quick-collection{padding:14px 7px;gap:6px}.quick-text strong{font-size:10px}.quick-text small{display:none}.collection-symbol{width:27px;height:27px}.collection-symbol svg{width:18px}.catalog-page-intro{padding:28px 23px}.catalog-page-intro h1{font-size:24px}}
</style>
