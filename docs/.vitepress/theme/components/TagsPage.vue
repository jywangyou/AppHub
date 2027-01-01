<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { withBase } from 'vitepress'
import { data as apps } from '../data/apps.data'
import { aggregateTags } from '../composables/catalog'
import { tagStyle } from '../composables/colors'
import CatalogBrowser from './CatalogBrowser.vue'
import Icon from './Icon.vue'

type TagScope = 'all' | 'multiple' | 'single'

const search = ref('')
const scope = ref<TagScope>('all')
const activeTag = ref('')
const results = ref<HTMLElement | null>(null)
const tags = computed(() => aggregateTags(apps))
const multipleTags = computed(() => tags.value.filter(tag => tag.count > 1))
const singleTags = computed(() => tags.value.filter(tag => tag.count === 1))
const scopes = computed(() => [
  { value: 'all' as const, label: '全部标签', count: tags.value.length },
  { value: 'multiple' as const, label: '多应用标签', count: multipleTags.value.length },
  { value: 'single' as const, label: '单应用标签', count: singleTags.value.length },
])
const visibleTags = computed(() => {
  const list = scope.value === 'multiple' ? multipleTags.value : scope.value === 'single' ? singleTags.value : tags.value
  const query = search.value.trim().toLocaleLowerCase()
  return query ? list.filter(tag => tag.name.toLocaleLowerCase().includes(query)) : list
})
const maximum = computed(() => Math.max(1, ...tags.value.map(tag => tag.count)))
const selectedCount = computed(() => apps.filter(app => app.tags.includes(activeTag.value)).length)

function cloudStyle(tag: { name: string; count: number }) {
  const weight = Math.sqrt((tag.count - 1) / Math.max(1, maximum.value - 1))
  return {
    ...tagStyle(tag.name),
    '--cloud-size': `${14 + Math.round(weight * 14)}px`,
    '--cloud-weight': weight > 0.6 ? '650' : '500',
  }
}

function readTagFromUrl() {
  activeTag.value = new URLSearchParams(window.location.search).get('tag') || ''
}

onMounted(() => {
  readTagFromUrl()
  window.addEventListener('popstate', readTagFromUrl)
})
onBeforeUnmount(() => window.removeEventListener('popstate', readTagFromUrl))

async function chooseTag(tag: string) {
  activeTag.value = activeTag.value === tag ? '' : tag
  const url = new URL(window.location.href)
  if (activeTag.value) url.searchParams.set('tag', activeTag.value)
  else url.searchParams.delete('tag')
  window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash)
  await nextTick()
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  results.value?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}

function resetTagFilters() {
  search.value = ''
  scope.value = 'all'
}
</script>

<template>
  <main id="main-content" class="page-container tags-page" tabindex="-1">
    <nav class="page-breadcrumb" aria-label="面包屑导航">
      <a :href="withBase('/')">首页</a><Icon name="chevron-right" :size="12" /><span aria-current="page">标签发现</span>
    </nav>

    <header class="tags-header">
      <div class="tags-heading">
        <span class="heading-icon" aria-hidden="true"><Icon name="tag" :size="23" /></span>
        <div><h1>标签发现<span>跟着兴趣，找到好工具</span></h1><p>从一个关键词出发，探索适合你的应用。</p></div>
      </div>
      <dl class="tags-stats" aria-label="标签库统计">
        <div><dt>兴趣标签</dt><dd>{{ tags.length }}</dd></div>
        <div><dt>精选应用</dt><dd>{{ apps.length }}</dd></div>
      </dl>
    </header>

    <section class="tag-panel" aria-labelledby="tag-panel-title">
      <div class="tag-panel-top">
        <div class="tag-panel-heading"><h2 id="tag-panel-title"><Icon name="sparkles" :size="17" />挑一个感兴趣的标签</h2><p>每个关键词，都是一个新的发现入口。</p></div>
        <label class="tag-search">
          <Icon name="search" :size="16" /><input v-model="search" type="search" placeholder="搜索标签，如「开源」" aria-label="搜索标签" aria-controls="explore-tag-cloud" />
          <button v-if="search" type="button" aria-label="清除标签搜索" @click="search = ''"><Icon name="close" :size="14" /></button><span v-else class="search-symbol" aria-hidden="true">#</span>
        </label>
      </div>

      <div class="tag-panel-tools">
        <div class="tag-scopes" role="group" aria-label="按标签关联的应用数量筛选">
          <button v-for="item in scopes" :key="item.value" type="button" :class="{ active: scope === item.value }" :aria-pressed="scope === item.value" @click="scope = item.value">{{ item.label }}<span>{{ item.count }}</span></button>
        </div>
        <span class="cloud-legend"><span aria-hidden="true">Aa</span>字号越大，关联应用越多</span>
      </div>

      <div id="explore-tag-cloud" class="tag-cloud-wrap">
        <div v-if="visibleTags.length" class="explore-tag-cloud" aria-label="选择标签以筛选下方应用">
          <button v-for="tag in visibleTags" :key="tag.name" type="button" class="cloud-tag" :class="{ 'is-active': activeTag === tag.name, 'has-multiple': tag.count > 1 }" :style="cloudStyle(tag)" :aria-pressed="activeTag === tag.name" aria-controls="tag-results" :title="tag.name + ' · ' + tag.count + ' 款应用'" @click="chooseTag(tag.name)">
            <Icon v-if="activeTag === tag.name" name="check" :size="15" /><span v-else class="tag-hash" aria-hidden="true">#</span><span class="tag-name">{{ tag.name }}</span><span class="tag-count">{{ tag.count }}<span class="sr-only"> 款应用</span></span>
          </button>
        </div>
        <div v-else class="tag-empty" role="status">
          <span class="tag-empty-icon"><Icon :name="tags.length ? 'search' : 'tag'" :size="24" /></span>
          <h3>{{ tags.length ? '没有找到匹配的标签' : '标签还在整理中' }}</h3>
          <p>{{ tags.length ? '换个关键词，或查看全部标签继续探索。' : '可以先在下方浏览已收录的应用。' }}</p>
          <button v-if="tags.length" type="button" @click="resetTagFilters">查看全部标签<Icon name="arrow-right" :size="14" /></button>
        </div>
      </div>

      <div class="tag-panel-bottom">
        <span role="status" aria-live="polite" aria-atomic="true">{{ search.trim() || scope !== 'all' ? '找到' : '共' }} <strong>{{ visibleTags.length }}</strong> 个标签<span v-if="scope === 'multiple'" class="scope-description"> · 关联 2 款及以上应用</span><span v-else-if="scope === 'single'" class="scope-description"> · 关联 1 款应用</span></span>
        <span class="tag-interaction-hint"><Icon name="tag" :size="12" />{{ activeTag ? '再次点击已选标签，即可取消' : '点击标签，查看相关应用' }}</span>
      </div>
    </section>

    <section id="tag-results" ref="results" class="tag-results" aria-label="标签筛选结果">
      <div v-if="activeTag" class="selection-bar" :style="tagStyle(activeTag)" aria-live="polite">
        <div class="selection-details"><span class="selection-label">正在探索</span><strong><Icon name="tag" :size="14" />{{ activeTag }}</strong><span class="selection-count">{{ selectedCount ? selectedCount + ' 款相关应用' : '暂无关联应用，可换个标签试试' }}</span></div>
        <button type="button" class="clear-tag" @click="chooseTag(activeTag)"><Icon name="close" :size="14" />清除标签</button>
      </div>
      <CatalogBrowser mode="tags" :initial-tag="activeTag" @tag-change="activeTag = $event" />
    </section>
  </main>
</template>

<style scoped>
.tags-page { max-width: 1180px; padding-top: 25px; padding-bottom: 64px; }
.page-breadcrumb { display: flex; align-items: center; gap: 8px; color: var(--app-muted); font-size: 11px; }
.page-breadcrumb a { transition: color .2s; }
.page-breadcrumb a:hover { color: var(--app-primary-ink, #526eb8); }
.page-breadcrumb > span { color: var(--app-text); }
.tags-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 27px 0 25px; }
.tags-heading { display: flex; align-items: center; gap: 15px; min-width: 0; }
.heading-icon { display: grid; width: 50px; height: 50px; flex-shrink: 0; place-items: center; border: 1px solid color-mix(in srgb, var(--app-primary, #8fabf5) 24%, var(--app-line)); border-radius: 16px; background: linear-gradient(135deg, var(--app-primary-soft, #edf2ff), var(--app-accent-soft, #fbedf3)); color: var(--app-primary-ink, #526eb8); }
.tags-heading h1 { display: flex; align-items: center; flex-wrap: wrap; gap: 13px; margin: 0; color: var(--app-text); font-size: 27px; font-weight: 650; line-height: 1.45; letter-spacing: -.7px; }
.tags-heading h1 > span { padding: 4px 9px; border-radius: 6px; background: var(--app-accent-soft, #fbedf3); color: var(--app-accent-ink, #a64d74); font-size: 10px; font-weight: 500; letter-spacing: 0; }
.tags-heading p { margin: 6px 0 0; color: var(--app-muted); font-size: 12px; line-height: 1.8; }
.tags-stats { display: flex; flex-shrink: 0; align-items: center; gap: 25px; margin: 0; }
.tags-stats > div { display: flex; flex-direction: column-reverse; gap: 3px; text-align: right; }
.tags-stats > div + div { padding-left: 25px; border-left: 1px solid var(--app-line); }
.tags-stats dt { color: var(--app-muted); font-size: 10px; }
.tags-stats dd { margin: 0; color: var(--app-primary-ink, #526eb8); font-family: var(--app-mono, monospace); font-size: 24px; font-weight: 600; line-height: 1.3; letter-spacing: -.8px; }
.tags-stats > div + div dd { color: var(--app-accent-ink, #a64d74); }
.tag-panel { overflow: hidden; border: 1px solid var(--app-line); border-radius: 18px; background: var(--app-surface); box-shadow: 0 5px 22px color-mix(in srgb, var(--app-primary, #8fabf5) 5%, transparent); }
.tag-panel-top { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 25px 27px 21px; }
.tag-panel-heading h2 { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--app-text); font-size: 15px; font-weight: 650; }
.tag-panel-heading h2 > svg { color: var(--app-accent-ink, #a64d74); }
.tag-panel-heading p { margin: 7px 0 0; color: var(--app-muted); font-size: 11px; line-height: 1.8; }
.tag-search { display: flex; width: 263px; min-height: 39px; flex-shrink: 0; align-items: center; gap: 9px; padding: 0 11px; border: 1px solid var(--app-line); border-radius: 10px; background: var(--app-soft); color: var(--app-muted); transition: border-color .2s, box-shadow .2s; }
.tag-search:focus-within { border-color: var(--app-primary, #8fabf5); box-shadow: 0 0 0 3px color-mix(in srgb, var(--app-primary, #8fabf5) 15%, transparent); }
.tag-search input { width: 100%; min-width: 0; padding: 0; border: 0; outline: 0; background: transparent; color: var(--app-text); font: inherit; font-size: 11px; }
.tag-search input:focus-visible { outline: none; }
.tag-search input::-webkit-search-cancel-button { display: none; }
.tag-search input::placeholder { color: var(--app-muted); }
.tag-search > button { display: grid; width: 25px; height: 27px; flex-shrink: 0; place-items: center; border-radius: 6px; color: var(--app-muted); }
.tag-search > button:hover { background: var(--app-primary-soft, #edf2ff); color: var(--app-primary-ink, #526eb8); }
.search-symbol { color: var(--app-primary-ink, #526eb8); font-family: var(--app-mono, monospace); font-size: 16px; opacity: .6; }
.tag-panel-tools { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin: 0 27px; padding-bottom: 17px; border-bottom: 1px solid var(--app-line); }
.tag-scopes { display: flex; flex-wrap: wrap; gap: 6px; }
.tag-scopes button { display: inline-flex; min-height: 31px; align-items: center; gap: 6px; padding: 5px 9px; border: 1px solid transparent; border-radius: 8px; color: var(--app-muted); font-size: 11px; line-height: 1.6; transition: border-color .2s, background .2s, color .2s; }
.tag-scopes button > span { font-family: var(--app-mono, monospace); font-size: 9px; opacity: .7; }
.tag-scopes button:hover { background: var(--app-soft); color: var(--app-text); }
.tag-scopes button.active { border-color: color-mix(in srgb, var(--app-primary, #8fabf5) 26%, var(--app-line)); background: var(--app-primary-soft, #edf2ff); color: var(--app-primary-ink, #526eb8); font-weight: 600; }
.cloud-legend { display: inline-flex; align-items: center; gap: 7px; color: var(--app-muted); font-size: 10px; }
.cloud-legend > span { color: var(--app-accent-ink, #a64d74); font-family: Georgia, serif; font-size: 17px; letter-spacing: -1px; }
.tag-cloud-wrap { display: flex; min-height: 239px; align-items: center; justify-content: center; padding: 28px 32px 30px; }
.explore-tag-cloud { display: flex; width: 100%; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px 10px; }
.cloud-tag { display: inline-flex; max-width: 100%; min-height: 37px; align-items: center; gap: 5px; padding: 7px 12px; border: 1px solid var(--tag-border); border-radius: 11px; background: var(--tag-soft); color: var(--tag-ink); font-size: var(--cloud-size); font-weight: var(--cloud-weight); line-height: 1.45; cursor: pointer; transition: background .2s, border-color .2s, box-shadow .2s, transform .2s; }
.cloud-tag.has-multiple { padding: 8px 14px; border-radius: 13px; }
.cloud-tag:hover { transform: translateY(-2px); border-color: var(--tag-color); background: var(--tag-hover); box-shadow: 0 5px 13px var(--tag-glow); }
.cloud-tag.is-active { border-color: var(--tag-color); background: var(--tag-hover); box-shadow: 0 0 0 2px var(--tag-glow); }
.cloud-tag:focus-visible { outline: 2px solid var(--tag-ink); outline-offset: 4px; }
.tag-name { overflow-wrap: anywhere; text-align: left; }
.tag-hash { font-size: .8em; font-weight: 400; opacity: .65; }
.tag-count { display: inline-grid; min-width: 18px; min-height: 18px; flex-shrink: 0; place-items: center; margin-left: 3px; padding: 1px 4px; border-radius: 5px; background: color-mix(in srgb, var(--tag-color) 9%, transparent); font-family: var(--app-mono, monospace); font-size: 10px; font-weight: 500; line-height: 1.4; }
.tag-panel-bottom { display: flex; min-height: 45px; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 7px 14px; padding: 12px 27px; border-top: 1px solid var(--app-line); background: var(--app-soft); color: var(--app-muted); font-size: 10px; }
.tag-panel-bottom strong { padding: 0 2px; color: var(--app-primary-ink, #526eb8); font-family: var(--app-mono, monospace); font-weight: 600; }
.tag-interaction-hint { display: inline-flex; align-items: center; gap: 5px; }
.tag-interaction-hint > svg { color: var(--app-accent-ink, #a64d74); }
.tag-empty { display: flex; min-height: 180px; align-items: center; justify-content: center; flex-direction: column; text-align: center; }
.tag-empty-icon { display: grid; width: 47px; height: 47px; place-items: center; border-radius: 15px; background: var(--app-primary-soft, #edf2ff); color: var(--app-primary-ink, #526eb8); }
.tag-empty h3 { margin: 13px 0 5px; color: var(--app-text); font-size: 14px; font-weight: 600; }
.tag-empty p { margin: 0; color: var(--app-muted); font-size: 11px; line-height: 1.8; }
.tag-empty button { display: inline-flex; align-items: center; gap: 6px; margin-top: 13px; padding: 7px 11px; border: 1px solid color-mix(in srgb, var(--app-primary, #8fabf5) 30%, var(--app-line)); border-radius: 8px; background: var(--app-primary-soft, #edf2ff); color: var(--app-primary-ink, #526eb8); font-size: 11px; transition: border-color .2s; }
.tag-empty button:hover { border-color: var(--app-primary, #8fabf5); }
.tag-results { margin-top: 34px; scroll-margin-top: 104px; }
.selection-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 24px; padding: 13px 16px; border: 1px solid var(--tag-border); border-radius: 12px; background: var(--tag-soft); color: var(--tag-ink); }
.selection-details { display: flex; min-width: 0; align-items: center; flex-wrap: wrap; gap: 11px; }
.selection-label { font-size: 11px; }
.selection-details strong { display: inline-flex; align-items: center; gap: 6px; overflow-wrap: anywhere; font-size: 14px; font-weight: 650; }
.selection-count { padding-left: 11px; border-left: 1px solid var(--tag-border); font-size: 10px; }
.clear-tag { display: flex; min-height: 31px; flex-shrink: 0; align-items: center; gap: 5px; padding: 5px 9px; border: 1px solid var(--tag-border); border-radius: 7px; background: var(--tag-soft); color: inherit; font-size: 10px; transition: background .2s, border-color .2s; }
.clear-tag:hover { border-color: var(--tag-color); background: var(--tag-hover); }
.clear-tag:focus-visible { outline-color: var(--tag-ink); }
.dark .cloud-tag { border-color: var(--tag-dark-border); background: var(--tag-dark-soft); color: var(--tag-dark-ink); }
.dark .cloud-tag:hover, .dark .cloud-tag.is-active { border-color: var(--tag-color); background: var(--tag-dark-hover); }
.dark .cloud-tag:focus-visible { outline-color: var(--tag-dark-ink); }
.dark .tag-count { background: color-mix(in srgb, var(--tag-color) 14%, transparent); }
.dark .selection-bar { border-color: var(--tag-dark-border); background: var(--tag-dark-soft); color: var(--tag-dark-ink); }
.dark .selection-count, .dark .clear-tag { border-color: var(--tag-dark-border); }
.dark .clear-tag { background: var(--tag-dark-soft); }
.dark .clear-tag:hover { border-color: var(--tag-color); background: var(--tag-dark-hover); }
.dark .clear-tag:focus-visible { outline-color: var(--tag-dark-ink); }
@media (max-width: 768px) {
  .tags-page { padding-top: 21px; padding-bottom: 44px; }
  .tags-header { gap: 18px; padding: 24px 0; }
  .tags-heading { gap: 11px; }
  .heading-icon { width: 44px; height: 44px; border-radius: 14px; }
  .tags-heading h1 { gap: 8px; font-size: 24px; }
  .tags-heading h1 > span { display: none; }
  .tags-stats { gap: 18px; }
  .tags-stats > div + div { padding-left: 18px; }
  .tags-stats dd { font-size: 21px; }
  .tag-panel-top { padding: 22px 21px 18px; gap: 18px; }
  .tag-search { width: 222px; }
  .tag-panel-tools { margin: 0 21px; }
  .cloud-legend { font-size: 9px; }
  .tag-cloud-wrap { padding: 25px 22px; }
  .explore-tag-cloud { gap: 10px 8px; }
  .cloud-tag { font-size: calc(var(--cloud-size) * .93); }
  .tag-panel-bottom { padding: 12px 21px; }
  .tag-results { margin-top: 28px; }
}
@media (max-width: 560px) {
  .tags-header { align-items: flex-start; flex-wrap: wrap; gap: 15px; padding: 23px 0 21px; }
  .tags-heading { width: 100%; }
  .tags-heading h1 { font-size: 25px; }
  .tags-heading p { font-size: 11px; }
  .tags-stats { gap: 15px; padding-left: 2px; }
  .tags-stats > div { flex-direction: row; align-items: baseline; gap: 7px; }
  .tags-stats > div + div { padding-left: 15px; }
  .tags-stats dd { font-size: 17px; letter-spacing: -.5px; }
  .tag-panel { border-radius: 15px; }
  .tag-panel-top { align-items: stretch; flex-direction: column; gap: 15px; padding: 20px 17px 16px; }
  .tag-panel-heading h2 { font-size: 14px; }
  .tag-search { width: 100%; min-height: 41px; }
  .tag-search input { font-size: 12px; }
  .tag-panel-tools { margin: 0 17px; padding-bottom: 14px; gap: 9px; }
  .tag-scopes { gap: 3px; }
  .tag-scopes button { min-height: 34px; padding: 5px 8px; font-size: 10px; }
  .cloud-legend { width: 100%; padding-left: 4px; font-size: 9px; }
  .cloud-legend > span { font-size: 15px; }
  .tag-cloud-wrap { min-height: 200px; padding: 22px 15px; }
  .explore-tag-cloud { gap: 9px 7px; }
  .cloud-tag { min-height: 35px; gap: 4px; padding: 7px 9px; border-radius: 9px; font-size: calc(var(--cloud-size) * .88); }
  .cloud-tag.has-multiple { padding: 7px 10px; border-radius: 11px; }
  .tag-count { min-width: 16px; min-height: 16px; margin-left: 1px; font-size: 9px; }
  .tag-panel-bottom { align-items: flex-start; flex-direction: column; padding: 11px 17px; font-size: 9px; }
  .tag-interaction-hint { font-size: 9px; }
  .selection-bar { align-items: flex-start; padding: 12px; margin-bottom: 20px; }
  .selection-details { gap: 6px 9px; }
  .selection-label { font-size: 10px; }
  .selection-details strong { font-size: 12px; }
  .selection-count { width: 100%; padding-left: 0; border-left: 0; font-size: 10px; }
  .clear-tag { min-height: 32px; padding: 5px 7px; font-size: 9px; }
}
@media (prefers-reduced-motion: reduce) {
  .cloud-tag { transition: none; }
  .cloud-tag:hover { transform: none; }
}
</style>
