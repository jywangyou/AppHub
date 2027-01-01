<script setup lang="ts">
import { ref, computed, nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute, withBase } from 'vitepress'
import { data as apps } from '../data/apps.data'
import { categories, platforms } from '../composables/catalog'
import { useFavorites } from '../composables/useFavorites'
import { tagStyle } from '../composables/colors'
import AppCard from './AppCard.vue'
import Icon from './Icon.vue'
import SoftSelect from './SoftSelect.vue'

const props = withDefaults(defineProps<{ mode?: 'home' | 'catalog' | 'tags' | 'favorites'; initialTag?: string }>(), { mode: 'home' })
const route = useRoute()
const emit = defineEmits<{ tagChange: [tag: string] }>()
const { ids } = useFavorites()
const category = ref('全部应用')
const platform = ref('全部平台')
const query = ref('')
const selectedTag = ref(props.initialTag || '')
const sort = ref('recommended')
const view = ref('grid')
const batchSize = 9
const visibleCount = ref(batchSize)
const appending = ref(false)
const supportsObserver = ref(true)
const loadTrigger = ref<HTMLElement | null>(null)
const gridRoot = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null
let mounted = false
let renderVersion = 0
const sortOptions = [
  { value: 'recommended', label: '编辑推荐', icon: 'sparkles' },
  { value: 'newest', label: '最近更新', icon: 'refresh' },
  { value: 'name', label: '名称排序', icon: 'list' },
]
const platformOptions = computed(() => platforms.map(name => ({
  value: name,
  label: name,
  icon: name === '全部平台' ? 'grid' : name === 'macOS' ? 'apple' : name === 'Web' ? 'globe' : 'monitor',
  hint: (name === '全部平台' ? apps.length : apps.filter(app => app.platforms.includes(name)).length) + ' 款',
})))
const results = computed(() => {
  const list = apps.filter(app =>
    (props.mode !== 'favorites' || ids.value.includes(app.id)) &&
    (category.value === '全部应用' || app.category === category.value) &&
    (platform.value === '全部平台' || app.platforms.includes(platform.value)) &&
    (!selectedTag.value || app.tags.includes(selectedTag.value)) &&
    (!query.value.trim() || [app.title, app.description, app.category, ...app.tags].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()))
  )
  return [...list].sort((a, b) => sort.value === 'name' ? a.title.localeCompare(b.title) : sort.value === 'newest' ? b.date.localeCompare(a.date) : Number(b.featured) - Number(a.featured) || a.featuredOrder - b.featuredOrder || b.date.localeCompare(a.date))
})
const shownApps = computed(() => results.value.slice(0, visibleCount.value))
const hasMore = computed(() => visibleCount.value < results.value.length)
const nextBatchCount = computed(() => Math.min(batchSize, results.value.length - shownApps.value.length))
const progress = computed(() => results.value.length ? (shownApps.value.length / results.value.length) * 100 : 0)
const filtered = computed(() => category.value !== '全部应用' || platform.value !== '全部平台' || !!selectedTag.value || !!query.value)
watch([category, platform, selectedTag, query, sort], () => { resetVisible(); syncUrl() })
watch([ids, () => props.mode], resetVisible, { deep: true })
watch(selectedTag, (tag) => emit('tagChange', tag))
watch(() => props.initialTag, (tag) => { selectedTag.value = tag || '' })
watch(loadTrigger, observeTrigger, { flush: 'post' })

function observeTrigger() {
  observer?.disconnect()
  observer = null
  if (!mounted || !supportsObserver.value || !loadTrigger.value || !hasMore.value) return
  const version = renderVersion
  const nextObserver = new IntersectionObserver(entries => {
    if (observer !== nextObserver || version !== renderVersion) return
    if (entries.some(entry => entry.target === loadTrigger.value && entry.isIntersecting && entry.intersectionRatio > 0)) void showMore()
  }, { rootMargin: '0px', threshold: 0.01 })
  observer = nextObserver
  observer.observe(loadTrigger.value)
}
function resetVisible() {
  renderVersion++
  observer?.disconnect()
  visibleCount.value = batchSize
  appending.value = false
  void nextTick(() => { if (mounted) observeTrigger() })
}
async function showMore(manual = false) {
  if (!mounted || appending.value || !hasMore.value) return
  const version = renderVersion
  const firstNewIndex = shownApps.value.length
  observer?.disconnect()
  appending.value = true
  visibleCount.value = Math.min(visibleCount.value + batchSize, results.value.length)
  // All data is local. Wait only for Vue to render the next cards.
  await nextTick()
  if (!mounted || version !== renderVersion) return
  appending.value = false
  if (manual) gridRoot.value?.querySelector<HTMLElement>('[data-catalog-index="' + firstNewIndex + '"] h3 a')?.focus({ preventScroll: true })
  observeTrigger()
}
function syncUrl() {
  if (typeof window === 'undefined') return
  const url = new URL(window.location.href)
  for (const [key, value, fallback] of [['category', category.value, '全部应用'], ['platform', platform.value, '全部平台'], ['tag', selectedTag.value, ''], ['q', query.value, ''], ['sort', sort.value, 'recommended']]) {
    if (value !== fallback) url.searchParams.set(key, value); else url.searchParams.delete(key)
  }
  window.history.replaceState(window.history.state, '', url.toString())
}
function readUrl() {
  const params = new URLSearchParams(window.location.search)
  category.value = categories.includes(params.get('category') || '') ? params.get('category')! : '全部应用'
  platform.value = platforms.includes(params.get('platform') || '') ? params.get('platform')! : '全部平台'
  selectedTag.value = params.get('tag') || props.initialTag || ''
  query.value = params.get('q') || ''
  sort.value = sortOptions.some(option => option.value === params.get('sort')) ? params.get('sort')! : 'recommended'
}
onMounted(() => {
  mounted = true
  supportsObserver.value = typeof window.IntersectionObserver === 'function'
  readUrl()
  void nextTick(observeTrigger)
})
onBeforeUnmount(() => {
  mounted = false
  renderVersion++
  observer?.disconnect()
  observer = null
})
watch(() => route.path, () => { if (typeof window !== 'undefined') readUrl() })
function selectTag(tag: string) { selectedTag.value = selectedTag.value === tag ? '' : tag }
function clear() { category.value = '全部应用'; platform.value = '全部平台'; selectedTag.value = ''; query.value = '' }
defineExpose({ selectTag })
</script>

<template>
  <section id="app-catalog" class="catalog-browser" aria-label="应用列表">
    <div class="catalog-title-row">
      <div class="catalog-title"><span class="section-mark"></span><h2>{{ mode === 'favorites' ? '我的应用收藏' : mode === 'tags' ? '循着兴趣，发现好用' : '发现好应用' }}</h2><span class="result-count">{{ results.length }}</span></div>
      <SoftSelect v-model="sort" :options="sortOptions" label="应用排序" leading-icon="filter" variant="quiet" align="end" />
    </div>
    <p v-if="mode === 'favorites'" class="favorites-note">喜欢的工具，都在这里。收藏保存在当前浏览器，无需登录。</p>
    <div class="catalog-tabs" role="group" aria-label="应用分类"><button v-for="name in categories" :key="name" type="button" :class="{ active: category === name }" :aria-pressed="category === name" @click="category = name">{{ name }}</button></div>
    <div class="catalog-toolbar">
      <SoftSelect v-model="platform" :options="platformOptions" label="选择应用平台" leading-icon="monitor" />
      <button v-if="selectedTag" type="button" class="active-tag" :style="tagStyle(selectedTag)" :aria-label="'清除标签：' + selectedTag" @click="selectedTag = ''"># {{ selectedTag }} <Icon name="close" :size="11" /></button>
      <span v-else class="toolbar-hint">{{ filtered ? `找到 ${results.length} 款好工具` : '精心挑选，值得一试' }}</span>
      <div class="toolbar-right"><label class="catalog-search"><Icon name="search" :size="14" /><input v-model="query" type="search" aria-label="筛选当前应用" placeholder="搜索应用…" /></label><span class="toolbar-divider"></span><div class="view-switch" role="group" aria-label="列表显示方式"><button type="button" class="view-button" :class="{ active: view === 'grid' }" aria-label="网格视图" :aria-pressed="view === 'grid'" @click="view = 'grid'"><Icon name="grid" :size="15" /></button><button type="button" class="view-button" :class="{ active: view === 'list' }" aria-label="列表视图" :aria-pressed="view === 'list'" @click="view = 'list'"><Icon name="list" :size="16" /></button></div></div>
    </div>
    <div v-if="shownApps.length" ref="gridRoot" class="apps-grid" :class="{ 'list-view': view === 'list' }" :aria-busy="appending"><AppCard v-for="(app, index) in shownApps" :key="app.id" :app="app" :data-catalog-index="index" :compact="view === 'list'" @tag="selectTag" /></div>
      <div v-else class="catalog-empty"><span class="empty-icon"><Icon :name="mode === 'favorites' && !ids.length ? 'heart' : 'search'" :size="30" /></span><h3>{{ mode === 'favorites' && !ids.length ? '你的工具收藏夹，等你来填满' : '还没找到匹配的应用' }}</h3><p>{{ mode === 'favorites' && !ids.length ? '点击应用卡片上的爱心，留住每一次心动。' : '试试其他关键词，或换一个分类再看看。' }}</p><button v-if="filtered" class="button-primary" @click="clear">清除筛选</button><a v-else-if="mode === 'favorites'" class="button-primary" :href="withBase('/')">去发现好应用 <Icon name="arrow-right" :size="15" /></a></div>
    <div v-if="results.length" class="catalog-continuation">
      <div class="catalog-progress"><span>已发现 <strong>{{ shownApps.length }}</strong> / {{ results.length }} 款应用</span><span class="progress-track" aria-hidden="true"><span :style="{ width: progress + '%' }"></span></span></div>
      <div v-if="hasMore" ref="loadTrigger" class="load-trigger"><span class="continue-hint"><Icon name="sparkles" :size="13" />{{ supportsObserver ? '继续向下，发现更多好应用' : '还有更多好应用等你发现' }}</span><button type="button" class="load-more" :class="{ 'keyboard-load-more': supportsObserver }" :disabled="appending" @click="showMore(true)">再显示 {{ nextBatchCount }} 款<Icon name="arrow-right" :size="13" /></button></div>
      <div v-else class="catalog-complete"><span class="complete-icon"><Icon name="check" :size="12" /></span><span>已经全部展示，愿你找到刚好喜欢的那一款。</span></div>
    </div>
    <p class="sr-only" role="status" aria-live="polite" aria-atomic="true">{{ results.length ? '已显示 ' + shownApps.length + ' 款应用，共 ' + results.length + ' 款。' + (hasMore ? '向下浏览或使用再显示按钮继续。' : '所有应用已展示。') : '没有符合当前条件的应用。' }}</p>
  </section>
</template>

<style scoped>
.catalog-browser { --catalog-accent: var(--app-primary, #8fabf5); --catalog-ink: var(--app-primary-ink, #4b65a1); scroll-margin-top: 100px; }
.catalog-title-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; margin-bottom: 20px; }
.catalog-title { display: flex; min-width: 0; align-items: center; gap: 10px; }
.section-mark { width: 5px; height: 22px; flex-shrink: 0; border-radius: 4px; background: var(--app-gradient, linear-gradient(180deg, #8fabf5, #e88dae)); }
.catalog-title h2 { margin: 0; color: var(--app-text, #2f2940); font-size: 22px; font-weight: 650; letter-spacing: -.6px; }
.result-count { padding: 3px 8px; border: 1px solid color-mix(in srgb, var(--catalog-accent) 9%, transparent); border-radius: 7px; background: var(--app-primary-soft, color-mix(in srgb, var(--catalog-accent) 8%, var(--app-surface, #fff))); color: var(--catalog-ink); font-family: var(--app-mono, monospace); font-size: 11px; font-weight: 600; line-height: 1.6; }
.catalog-tabs { display: flex; align-items: center; gap: 6px; overflow-x: auto; padding: 2px 1px 17px; border-bottom: 1px solid var(--app-line, #ece7f2); scrollbar-width: none; }
.catalog-tabs::-webkit-scrollbar { display: none; }
.catalog-tabs button { flex-shrink: 0; padding: 8px 13px; border: 1px solid transparent; border-radius: 10px; color: var(--app-muted, #938a9e); font-size: 12px; font-weight: 500; line-height: 1.6; white-space: nowrap; transition: background .2s, color .2s, box-shadow .2s; }
.catalog-tabs button.active { border-color: color-mix(in srgb, var(--catalog-accent) 20%, transparent); background: var(--catalog-accent); color: var(--app-on-primary); box-shadow: 0 4px 11px color-mix(in srgb, var(--catalog-accent) 18%, transparent); }
.catalog-tabs button:not(.active):hover { background: var(--app-primary-soft, color-mix(in srgb, var(--catalog-accent) 7%, var(--app-surface, #fff))); color: var(--catalog-ink); }
.catalog-tabs button:focus-visible { outline: 2px solid var(--catalog-accent); outline-offset: -2px; }
.catalog-toolbar { display: flex; align-items: center; gap: 12px; min-height: 35px; margin: 15px 0 20px; }
.toolbar-hint { padding-left: 12px; border-left: 1px solid var(--app-line, #ece7f2); color: var(--app-faint, #aaa1b4); font-size: 10px; white-space: nowrap; }
.toolbar-right { display: flex; align-items: center; gap: 7px; margin-left: auto; }
.catalog-search { display: flex; align-items: center; gap: 7px; min-height: 32px; padding: 0 8px; border: 1px solid transparent; border-radius: 8px; color: var(--app-faint, #aaa1b4); transition: background .2s, border-color .2s; }
.catalog-search:focus-within { border-color: color-mix(in srgb, var(--catalog-accent) 22%, var(--app-line, #ece7f2)); background: var(--app-surface, #fff); color: var(--catalog-ink); }
.catalog-search input { width: 93px; min-width: 0; padding: 0; border: 0; outline: none; background: transparent; color: var(--app-text, #30283f); font-size: 11px; }
.catalog-search input::placeholder { color: var(--app-faint, #aaa1b4); }
.catalog-search input:focus-visible { outline: none; }
.toolbar-divider { width: 1px; height: 15px; margin: 0 3px; background: var(--app-line, #ece7f2); }
.view-switch { display: flex; gap: 2px; padding: 3px; border: 1px solid var(--app-line, #ece7f2); border-radius: 9px; background: var(--app-surface, #fff); }
.view-button { display: grid; width: 25px; height: 25px; place-items: center; border-radius: 6px; color: var(--app-faint, #aaa1b4); transition: background .2s, color .2s; }
.view-button:hover { color: var(--catalog-ink); }
.view-button.active { background: var(--app-primary-soft, color-mix(in srgb, var(--catalog-accent) 10%, var(--app-surface, #fff))); color: var(--catalog-ink); }
.apps-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.apps-grid.list-view { grid-template-columns: 1fr; gap: 16px; }
.active-tag { display: flex; max-width: 145px; align-items: center; gap: 7px; padding: 5px 8px; border: 1px solid var(--tag-border, var(--app-line, #ece7f2)); border-radius: 7px; background: var(--tag-soft, #f4edff); color: var(--tag-ink, #724398); font-size: 10px; line-height: 1.6; white-space: nowrap; transition: background .2s, box-shadow .2s; }
.active-tag:hover { background: var(--tag-hover, #ece0ff); box-shadow: 0 3px 11px var(--tag-glow, #9747ff14); }
.dark .active-tag { border-color: var(--tag-dark-border); background: var(--tag-dark-soft); color: var(--tag-dark-ink); }
.dark .active-tag:hover { background: var(--tag-dark-hover); }
.catalog-empty { padding: 63px 20px; border: 1px dashed color-mix(in srgb, var(--catalog-accent) 21%, var(--app-line, #ece7f2)); border-radius: 17px; background: linear-gradient(140deg, var(--app-surface, #fff), color-mix(in srgb, var(--catalog-accent) 3%, var(--app-surface, #fff))); text-align: center; }
.empty-icon { display: inline-grid; width: 68px; height: 68px; place-items: center; border: 1px solid color-mix(in srgb, var(--catalog-accent) 12%, transparent); border-radius: 23px; background: var(--app-primary-soft, color-mix(in srgb, var(--catalog-accent) 8%, var(--app-surface, #fff))); color: var(--catalog-ink); transform: rotate(-6deg); }
.empty-icon > svg { transform: rotate(6deg); }
.catalog-empty h3 { margin: 22px 0 10px; color: var(--app-text, #30283f); font-size: 17px; font-weight: 600; letter-spacing: -.3px; }
.catalog-empty p { margin: 0 0 22px; color: var(--app-muted, #95899f); font-size: 12px; line-height: 1.8; }
.catalog-empty .button-primary { display: inline-flex; }
.catalog-continuation { margin-top: 27px; padding-top: 20px; border-top: 1px solid var(--app-line, #ece7f2); }
.catalog-progress { display: flex; align-items: center; justify-content: center; gap: 14px; color: var(--app-faint, #aaa1b4); font-size: 10px; line-height: 1.8; }
.catalog-progress strong { color: var(--app-muted, #8b7c99); font-family: var(--app-mono, monospace); font-size: 10px; font-weight: 500; }
.progress-track { display: block; width: 60px; height: 3px; overflow: hidden; border-radius: 3px; background: color-mix(in srgb, var(--catalog-accent) 10%, var(--app-surface, #fff)); }
.progress-track > span { display: block; height: 100%; border-radius: inherit; background: var(--catalog-accent); opacity: .65; transition: width .2s; }
.load-trigger { display: flex; min-height: 61px; align-items: center; justify-content: center; flex-wrap: wrap; gap: 12px 18px; padding-top: 12px; }
.continue-hint { display: inline-flex; align-items: center; gap: 6px; color: var(--app-faint, #aaa1b4); font-size: 10px; }
.continue-hint > svg { color: var(--catalog-ink); opacity: .6; }
.load-more { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border: 1px solid color-mix(in srgb, var(--catalog-accent) 15%, var(--app-line, #ece7f2)); border-radius: 9px; background: color-mix(in srgb, var(--catalog-accent) 5%, var(--app-surface, #fff)); color: var(--catalog-ink); font-family: inherit; font-size: 10px; line-height: 1.7; cursor: pointer; transition: background .2s, border-color .2s; }
.load-more:hover { border-color: color-mix(in srgb, var(--catalog-accent) 40%, var(--app-line, #ece7f2)); background: color-mix(in srgb, var(--catalog-accent) 9%, var(--app-surface, #fff)); }
.load-more:disabled { opacity: .5; cursor: default; }
.keyboard-load-more:not(:focus) { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
.catalog-complete { display: flex; min-height: 52px; align-items: center; justify-content: center; gap: 7px; padding-top: 12px; color: var(--app-faint, #aaa1b4); font-size: 10px; line-height: 1.8; }
.complete-icon { display: inline-grid; width: 18px; height: 18px; place-items: center; border-radius: 50%; background: var(--app-primary-soft, color-mix(in srgb, var(--catalog-accent) 8%, var(--app-surface, #fff))); color: var(--catalog-ink); }
.favorites-note { margin: -7px 0 24px; color: var(--app-muted, #95899f); font-size: 12px; line-height: 1.8; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--catalog-accent); outline-offset: 3px; }
@media (max-width: 1100px) { .apps-grid { gap: 15px; } .catalog-tabs { gap: 4px; } .catalog-tabs button { padding: 8px 10px; font-size: 11px; } .toolbar-hint { display: none; } }
@media (max-width: 760px) { .apps-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .catalog-tabs { gap: 5px; } .catalog-tabs button { padding: 8px 12px; } .catalog-title h2 { font-size: 20px; } .catalog-toolbar { gap: 9px; } }
@media (max-width: 520px) { .active-tag { max-width: 105px; gap: 4px; padding: 4px 6px; overflow: hidden; font-size: 9px; } .catalog-toolbar { flex-wrap: wrap; gap: 8px; } .toolbar-right { gap: 4px; } .catalog-search { gap: 5px; padding-right: 2px; padding-left: 2px; } .catalog-search input { width: 75px; font-size: 10px; } .toolbar-divider { margin: 0 2px; } .view-switch { gap: 0; padding: 2px; } .view-button { width: 23px; height: 25px; } .load-trigger { gap: 9px; } .continue-hint { font-size: 9px; } .catalog-complete { font-size: 9px; } .catalog-progress { font-size: 9px; } .catalog-title-row { gap: 8px; margin-bottom: 16px; } .catalog-title { gap: 7px; } }
@media (max-width: 430px) { .apps-grid { grid-template-columns: 1fr; gap: 18px; } .catalog-title h2 { font-size: 19px; } .catalog-toolbar:has(.active-tag) .toolbar-right { flex-basis: 100%; justify-content: flex-end; } }
@media (prefers-reduced-motion: reduce) { .catalog-tabs button, .load-more, .progress-track > span, .active-tag { transition: none; } }
</style>
