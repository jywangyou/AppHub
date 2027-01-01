<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { data as apps, type AppInfo } from '../data/apps.data'
import { useFavorites } from '../composables/useFavorites'
import { tagStyle } from '../composables/colors'
import { normalizeDownloads, validHttpUrl } from '../composables/downloads'
import Icon from './Icon.vue'
import AppIcon from './AppIcon.vue'
import DownloadChannels from './DownloadChannels.vue'

const { frontmatter, page } = useData()
const route = useRoute()
const favorites = useFavorites()

function normalizePath(path: string) {
  let value = path.split(/[?#]/)[0]
  try { value = decodeURIComponent(value) } catch { /* Preserve an already readable path. */ }
  return value.replace(/\.html$/, '').replace(/\/$/, '')
}
const app = computed<AppInfo>(() => {
  const found = apps.find(item => normalizePath(withBase(item.url)) === normalizePath(route.path))
  if (found) return found
  const f = frontmatter.value
  const downloads = normalizeDownloads(f)
  return {
    id: normalizePath(route.path).split('/').pop() || '', title: f.title || page.value.title,
    description: f.description || '', icon: f.icon || 'vscode', category: f.category || '应用推荐',
    tags: Array.isArray(f.tags) ? f.tags : [], platforms: Array.isArray(f.platforms) ? f.platforms : [],
    license: f.license || '详见官网', date: f.date ? String(f.date).slice(0, 10) : '', version: f.version || '官方稳定版',
    official: validHttpUrl(f.official), download: downloads.find(source => source.url)?.url || '', downloads, cover: f.cover || '',
    accent: f.accent || '#287a57', url: route.path, featured: Boolean(f.featured),
    featuredOrder: Number(f.featuredOrder || 99), featuredLabel: f.featuredLabel || '编辑精选',
  }
})
const saved = computed(() => favorites.has(app.value.id))
const related = computed(() => apps.filter(item => item.category === app.value.category && item.id !== app.value.id).slice(0, 3))
type TocItem = { title: string; slug: string; level: number; children?: TocItem[] }
function flattenHeaders(headers: TocItem[]): TocItem[] {
  return headers.flatMap(header => [header, ...flattenHeaders(header.children || [])])
}
const contents = computed(() => flattenHeaders(page.value.headers || []))
const categoryUrl = computed(() => withBase('/explore') + '?category=' + encodeURIComponent(app.value.category))
function backToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>

<template>
  <main id="main-content" class="article-page">
    <nav class="article-breadcrumb" aria-label="面包屑导航"><a :href="withBase('/')"><Icon name="home" :size="13" />首页</a><Icon name="chevron-right" :size="11" /><a :href="categoryUrl">{{ app.category }}</a><Icon name="chevron-right" :size="11" /><span>{{ app.title }}</span></nav>
    <div class="article-layout">
      <div class="article-main">
        <article class="article-sheet">
          <header class="article-heading">
            <div class="article-kicker"><span></span>值得发现的好工具<a :href="categoryUrl">{{ app.category }}<Icon name="arrow-up-right" :size="11" /></a></div>
            <div class="article-title-row"><span class="article-app-icon" :style="{ background: app.accent + '10' }"><AppIcon :icon="app.icon" :title="app.title" :size="58" /></span><div><h1>{{ app.title }}</h1><div class="article-meta"><span v-for="platform in app.platforms" :key="platform">{{ platform }}</span><span class="meta-dot">·</span><span class="license-label">{{ app.license }}</span></div></div></div>
            <p class="article-description">{{ app.description }}</p>
            <div class="article-tags"><a v-for="tag in app.tags" :key="tag" :style="tagStyle(tag)" :href="withBase('/tags') + '?tag=' + encodeURIComponent(tag)"><span>#</span>{{ tag }}</a><span v-if="app.date" class="article-published">更新于 {{ app.date }}</span></div>
          </header>
          <Content class="prose article-content" />
          <div class="article-endnote"><span class="endnote-mark">✦</span><p>好工具值得分享，适合自己的更值得留下。</p><button type="button" :class="{ saved }" @click="favorites.toggle(app.id)"><Icon :name="saved ? 'check' : 'heart'" :size="15" />{{ saved ? '已加入收藏' : '收藏这款应用' }}</button></div>
        </article>
        <section v-if="related.length" class="related-section" aria-labelledby="related-heading"><div class="related-heading-row"><div><span class="section-eyebrow">KEEP EXPLORING</span><h2 id="related-heading">你可能也会喜欢</h2></div><a :href="categoryUrl">更多{{ app.category }}<Icon name="arrow-right" :size="14" /></a></div><div class="related-grid"><a v-for="item in related" :key="item.id" class="related-card" :href="withBase(item.url)"><span class="related-icon" :style="{ background: item.accent + '10' }"><AppIcon :icon="item.icon" :title="item.title" :size="31" /></span><strong>{{ item.title }}</strong><p>{{ item.description }}</p><span class="related-category">{{ item.category }}<Icon name="arrow-up-right" :size="13" /></span></a></div></section>
      </div>
      <aside class="article-sidebar" aria-label="应用下载与文章目录">
        <div class="sidebar-sticky">
          <section class="download-card"><span class="sidebar-eyebrow">READY TO TRY?</span><div class="download-title"><AppIcon :icon="app.icon" :title="app.title" :size="41" /><div><strong>{{ app.title }}</strong><span>{{ app.category }}</span></div></div><dl class="app-facts"><div><dt>软件版本</dt><dd>{{ app.version }}</dd></div><div><dt>支持平台</dt><dd>{{ app.platforms.join(' / ') }}</dd></div><div><dt>授权方式</dt><dd>{{ app.license }}</dd></div><div v-if="app.date"><dt>更新日期</dt><dd>{{ app.date }}</dd></div></dl><DownloadChannels :downloads="app.downloads" /><div class="secondary-actions"><a v-if="app.official" :href="app.official" target="_blank" rel="noopener noreferrer"><Icon name="globe" :size="14" />官方网站</a><button type="button" :class="{ saved }" :aria-pressed="saved" @click="favorites.toggle(app.id)"><Icon :name="saved ? 'check' : 'heart'" :size="14" />{{ saved ? '已收藏' : '收藏应用' }}</button></div></section>
          <section v-if="contents.length" class="toc-card"><h2><Icon name="list" :size="15" />这篇文章</h2><nav aria-label="文章目录"><a v-for="header in contents" :key="header.slug" :href="'#' + header.slug" :class="{ nested: header.level > 2 }">{{ header.title }}</a></nav></section>
          <button type="button" class="back-top" @click="backToTop"><span>回到顶部</span><Icon name="arrow-up-right" :size="14" /></button>
        </div>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.article-page { width: calc(100% - 64px); max-width: 1180px; margin: 30px auto 0; }
.article-breadcrumb { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; min-height: 24px; margin-bottom: 23px; color: var(--app-muted, #8b978d); font-size: 11px; line-height: 1.8; }
.article-breadcrumb > a { display: inline-flex; align-items: center; gap: 5px; color: inherit; text-decoration: none; }
.article-breadcrumb > a:hover { color: var(--app-green, #287a57); }
.article-breadcrumb > span { color: var(--app-text, #314238); }
.article-breadcrumb > svg { opacity: .45; }
.article-layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: start; gap: 30px; }
.article-main { min-width: 0; }
.article-sidebar { align-self: stretch; }
.article-sheet { overflow: hidden; padding: 35px 39px 29px; border: 1px solid var(--app-line, #e5e9e1); border-radius: 14px; background: var(--app-surface, #fff); }
.article-heading { margin-bottom: 29px; padding-bottom: 26px; border-bottom: 1px solid var(--app-line, #e8ece4); }
.article-kicker { display: flex; align-items: center; gap: 6px; margin-bottom: 24px; color: var(--app-muted, #8c998e); font-size: 10px; letter-spacing: .3px; }
.article-kicker > span { width: 5px; height: 5px; border-radius: 50%; background: var(--app-green, #287a57); }
.article-kicker > a { display: inline-flex; align-items: center; gap: 3px; margin-left: auto; color: var(--app-green, #287a57); text-decoration: none; }
.article-title-row { display: flex; align-items: center; gap: 19px; }
.article-app-icon { display: grid; width: 78px; height: 78px; flex-shrink: 0; place-items: center; border: 1px solid var(--app-line, #e9ece5); border-radius: 18px; }
.article-app-icon > img { display: block; width: 58px; height: 58px; object-fit: contain; }
.article-title-row h1 { margin: 0 0 10px; color: var(--app-text, #253a2d); font-size: 34px; font-weight: 700; line-height: 1.25; letter-spacing: -.8px; overflow-wrap: anywhere; }
.article-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; color: var(--app-muted, #8b978d); font-size: 10px; line-height: 1.7; }
.article-meta > .meta-dot { margin: 0 1px; }
.license-label { color: var(--app-green, #287a57); }
.article-description { margin: 22px 0 17px; color: var(--app-muted, #748277); font-size: 14px; line-height: 1.9; }
.article-tags { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }
.article-tags > a { display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px; border: 1px solid var(--tag-border); border-radius: 7px; background: var(--tag-soft); color: var(--tag-ink); text-decoration: none; font-size: 11px; font-weight: 550; line-height: 1.7; transition: border-color .2s, background .2s, box-shadow .2s, transform .2s; }
.article-tags > a:hover { border-color: var(--tag-color); background: var(--tag-hover); box-shadow: 0 3px 10px var(--tag-glow); transform: translateY(-1px); }
.article-tags > a:focus-visible { outline-color: var(--tag-ink); }
.dark .article-tags > a { color: var(--tag-dark-ink); background: var(--tag-dark-soft); border-color: var(--tag-dark-border); }
.dark .article-tags > a:hover { border-color: var(--tag-color); background: var(--tag-dark-hover); }
.dark .article-tags > a:focus-visible { outline-color: var(--tag-dark-ink); }
.article-published { margin-left: auto; color: var(--app-muted, #94a08f); font-size: 10px; }
.article-content { min-width: 0; }
.article-endnote { display: flex; align-items: center; flex-direction: column; gap: 12px; margin-top: 37px; padding: 25px 15px 3px; border-top: 1px solid var(--app-line, #e5e9e1); text-align: center; }
.endnote-mark { color: #b4c3a6; font-size: 20px; }
.article-endnote > p { margin: 0; color: var(--app-muted, #8b978d); font-size: 11px; line-height: 1.8; }
.article-endnote > button { display: flex; align-items: center; gap: 7px; margin-top: 3px; padding: 9px 16px; border: 1px solid var(--app-line, #dde6d6); border-radius: 7px; background: var(--app-bg, #f7f9f3); color: var(--app-green, #287a57); font-family: inherit; font-size: 11px; cursor: pointer; }
.sidebar-sticky { position: sticky; top: 101px; }
.download-card { padding: 24px 22px 19px; border: 1px solid var(--app-line, #e1e7dc); border-radius: 14px; background: linear-gradient(150deg, var(--app-surface, #fff) 60%, var(--app-bg, #f3f6ed)); }
.sidebar-eyebrow { display: block; margin-bottom: 21px; color: var(--app-muted, #98a390); font-size: 8px; font-weight: 500; letter-spacing: 1.7px; }
.download-title { display: flex; align-items: center; gap: 11px; }
.download-title > img { display: block; width: 41px; height: 41px; object-fit: contain; }
.download-title > div { min-width: 0; }
.download-title strong { display: block; overflow-wrap: anywhere; color: var(--app-text, #253a2d); font-size: 16px; font-weight: 600; line-height: 1.5; }
.download-title div > span { display: block; margin-top: 3px; color: var(--app-muted, #8c998e); font-size: 10px; }
.app-facts { display: flex; flex-direction: column; gap: 13px; margin: 25px 0 24px; padding-top: 20px; border-top: 1px solid var(--app-line, #e8ece4); }
.app-facts > div { display: flex; justify-content: space-between; gap: 12px; font-size: 10px; line-height: 1.7; }
.app-facts dt { color: var(--app-muted, #94a08f); white-space: nowrap; }
.app-facts dd { max-width: 150px; margin: 0; color: var(--app-text, #4c6050); text-align: right; overflow-wrap: anywhere; }
.secondary-actions { display: flex; gap: 8px; margin-top: 9px; }
.secondary-actions > a, .secondary-actions > button { display: flex; min-width: 0; min-height: 35px; flex: 1; align-items: center; justify-content: center; gap: 6px; padding: 7px 5px; border: 1px solid var(--app-line, #e1e7dc); border-radius: 6px; background: var(--app-surface, #fff); color: var(--app-muted, #788775); text-decoration: none; font-family: inherit; font-size: 10px; cursor: pointer; }
.secondary-actions > a:hover, .secondary-actions > button:hover, .secondary-actions > button.saved { color: var(--app-green, #287a57); border-color: var(--app-green, #287a57); }
.toc-card { margin-top: 17px; padding: 20px 22px; border: 1px solid var(--app-line, #e1e7dc); border-radius: 14px; background: var(--app-surface, #fff); }
.toc-card > h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 15px; color: var(--app-text, #3d5141); font-size: 12px; font-weight: 600; }
.toc-card > h2 > svg { color: var(--app-muted, #899783); }
.toc-card nav { display: flex; flex-direction: column; gap: 1px; border-left: 1px solid var(--app-line, #e4eadc); }
.toc-card nav > a { display: block; margin-left: -1px; padding: 7px 0 7px 13px; border-left: 2px solid transparent; color: var(--app-muted, #82917c); text-decoration: none; font-size: 10px; line-height: 1.7; }
.toc-card nav > a.nested { padding-left: 23px; font-size: 9px; }
.toc-card nav > a:hover { border-left-color: var(--app-green, #287a57); color: var(--app-green, #287a57); }
.back-top { display: flex; align-items: center; gap: 7px; margin: 16px auto 0; padding: 5px; border: 0; background: none; color: var(--app-muted, #9ba68f); font-family: inherit; font-size: 10px; cursor: pointer; }
.back-top:hover { color: var(--app-green, #287a57); }
.related-section { margin-top: 34px; }
.related-heading-row { display: flex; align-items: flex-end; justify-content: space-between; gap: 15px; margin-bottom: 17px; }
.section-eyebrow { color: var(--app-muted, #97a48d); font-size: 8px; letter-spacing: 1.7px; }
.related-heading-row h2 { margin: 6px 0 0; color: var(--app-text, #2f4632); font-size: 20px; font-weight: 600; letter-spacing: -.4px; }
.related-heading-row > a { display: flex; align-items: center; gap: 6px; color: var(--app-muted, #819276); text-decoration: none; font-size: 10px; white-space: nowrap; }
.related-heading-row > a:hover { color: var(--app-green, #287a57); }
.related-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 13px; }
.related-card { display: block; min-width: 0; padding: 18px; border: 1px solid var(--app-line, #e2e8d9); border-radius: 12px; background: var(--app-surface, #fff); color: var(--app-text, #304b32); text-decoration: none; transition: border-color .2s, transform .2s; }
.related-card:hover { border-color: var(--app-green, #287a57); transform: translateY(-3px); }
.related-icon { display: grid; width: 43px; height: 43px; place-items: center; margin-bottom: 14px; border-radius: 10px; }
.related-icon > img { display: block; width: 31px; height: 31px; object-fit: contain; }
.related-card > strong { display: block; overflow: hidden; font-size: 12px; font-weight: 600; line-height: 1.7; white-space: nowrap; text-overflow: ellipsis; }
.related-card > p { display: -webkit-box; overflow: hidden; min-height: 37px; margin: 6px 0 13px; color: var(--app-muted, #8d9c7e); font-size: 10px; line-height: 1.85; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.related-category { display: flex; align-items: center; justify-content: space-between; color: var(--app-muted, #92a080); font-size: 9px; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--app-green, #287a57); outline-offset: 4px; }
@media (max-width: 1050px) { .article-layout { grid-template-columns: minmax(0, 1fr) 260px; gap: 22px; } .article-sheet { padding: 29px; } .download-card, .toc-card { padding-right: 18px; padding-left: 18px; } .related-card { padding: 15px; } }
@media (max-width: 800px) { .article-page { width: calc(100% - 40px); margin-top: 23px; } .article-layout { grid-template-columns: minmax(0, 1fr); gap: 25px; } .article-sidebar { grid-row: 2; } .sidebar-sticky { position: static; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 18px; align-items: start; } .toc-card { margin-top: 0; } .back-top { grid-column: 1 / -1; margin-top: 0; } .article-published { margin-left: 6px; } .related-section { margin-top: 26px; } }
@media (max-width: 540px) { .article-page { width: calc(100% - 32px); margin-top: 18px; } .article-breadcrumb { gap: 7px; margin-bottom: 17px; font-size: 10px; } .article-sheet { padding: 23px 20px; } .article-title-row { gap: 14px; } .article-app-icon { width: 64px; height: 64px; border-radius: 15px; } .article-app-icon > img { width: 46px; height: 46px; } .article-title-row h1 { margin-bottom: 7px; font-size: 27px; letter-spacing: -.5px; } .article-description { font-size: 12px; } .article-meta { gap: 5px; font-size: 9px; } .article-kicker { font-size: 9px; } .article-published { width: 100%; margin: 5px 0 0; } .related-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; } .related-card { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 2px 12px; align-items: center; padding: 15px; } .related-icon { grid-column: 1; grid-row: 1 / 3; margin-bottom: 0; } .related-card > strong { grid-column: 2; grid-row: 1; } .related-card > p { display: block; grid-column: 2; grid-row: 2; min-height: 0; margin: 0; white-space: nowrap; text-overflow: ellipsis; } .related-category { grid-column: 3; grid-row: 1 / 3; font-size: 0; } .related-category > svg { font-size: 12px; } .related-heading-row h2 { font-size: 18px; } .related-heading-row > a { font-size: 9px; } .sidebar-sticky { grid-template-columns: minmax(0, 1fr); gap: 14px; } .download-card { padding: 22px; } .toc-card { padding: 19px 22px; } .app-facts dd { max-width: 200px; } }
@media (prefers-reduced-motion: reduce) { .related-card, .article-tags > a { transition: none; transform: none; } }
</style>
