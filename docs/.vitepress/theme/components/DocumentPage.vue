<script setup lang="ts">
import { useRoute, withBase } from 'vitepress'
import Icon from './Icon.vue'

const route = useRoute()
const links = [
  { title: '发布一款应用', description: '新增 Markdown，让好工具被看见', url: '/guide/publishing', icon: 'book' },
  { title: '嵌入 HTML 代码', description: '在文章里展示可交互的软件演示', url: '/guide/html-embed', icon: 'code' },
  { title: '公共文章模板', description: '复制一份模板，开始你的分享', url: '/templates/app-template', icon: 'copy' },
  { title: '关于应用集', description: '认识这个小小的好工具收藏夹', url: '/about', icon: 'sparkles' },
]
function isCurrent(path: string) {
  return route.path.replace(/\.html$/, '').replace(/\/$/, '') === withBase(path).replace(/\/$/, '')
}
</script>

<template>
  <main id="main-content" class="document-page">
    <div class="document-topline"><a :href="withBase('/')"><Icon name="arrow-left" :size="13" />返回发现</a><span>一点说明，让分享变得更简单</span></div>
    <div class="document-layout">
      <article class="document-sheet"><div class="document-eyebrow"><span></span>帮助中心<span class="eyebrow-english">GUIDES & NOTES</span></div><Content class="prose document-content" /></article>
      <aside class="document-sidebar" aria-label="帮助中心导航"><div class="maintenance-card"><span class="maintenance-icon"><Icon name="folder" :size="21" /></span><h2>内容维护</h2><p>一份 Markdown，记录一款好工具。<br />把精力留给值得分享的内容。</p><nav><a v-for="link in links" :key="link.url" :href="withBase(link.url)" :class="{ active: isCurrent(link.url) }" :aria-current="isCurrent(link.url) ? 'page' : undefined"><Icon :name="link.icon" :size="17" /><span><strong>{{ link.title }}</strong><small>{{ link.description }}</small></span><Icon name="chevron-right" :size="13" /></a></nav><div class="maintenance-note"><Icon name="heart" :size="14" /><span>每一次分享，都让好工具<br />被更多人看见。</span></div></div><a class="explore-again" :href="withBase('/explore')">去发现下一款好工具<Icon name="arrow-up-right" :size="14" /></a></aside>
    </div>
  </main>
</template>

<style scoped>
.document-page { width: calc(100% - 64px); max-width: 1180px; margin: 30px auto 0; }
.document-topline { display: flex; align-items: center; justify-content: space-between; gap: 15px; min-height: 24px; margin-bottom: 23px; color: var(--app-muted, #8a988c); font-size: 10px; }
.document-topline > a { display: inline-flex; align-items: center; gap: 6px; color: var(--app-muted, #7d8d7c); text-decoration: none; }
.document-topline > a:hover { color: var(--app-green, #287a57); }
.document-topline > span { color: var(--app-muted, #9ca793); font-size: 9px; }
.document-layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: start; gap: 30px; }
.document-sheet { min-width: 0; overflow: hidden; padding: 31px 39px 35px; border: 1px solid var(--app-line, #e3e9dd); border-radius: 14px; background: linear-gradient(150deg, var(--app-surface, #fff) 70%, var(--app-bg, #f8faf4)); }
.document-eyebrow { display: flex; align-items: center; gap: 7px; margin-bottom: 22px; padding-bottom: 19px; border-bottom: 1px solid var(--app-line, #e8ece3); color: var(--app-green, #287a57); font-size: 10px; }
.document-eyebrow > span:first-child { width: 5px; height: 5px; border-radius: 50%; background: var(--app-green, #287a57); }
.eyebrow-english { margin-left: auto; color: var(--app-muted, #a0aa96); font-size: 8px; font-weight: 400; letter-spacing: 1.8px; }
.document-content { min-width: 0; }
.document-sidebar { position: sticky; top: 101px; }
.maintenance-card { overflow: hidden; padding: 25px 20px 0; border: 1px solid var(--app-line, #e2e8da); border-radius: 14px; background: var(--app-surface, #fff); }
.maintenance-icon { display: grid; width: 42px; height: 42px; place-items: center; border: 1px solid var(--app-line, #e3eadb); border-radius: 11px; background: var(--app-bg, #f1f6eb); color: var(--app-green, #287a57); }
.maintenance-card > h2 { margin: 17px 0 10px; color: var(--app-text, #344c32); font-size: 16px; font-weight: 600; line-height: 1.5; }
.maintenance-card > p { margin: 0 0 23px; color: var(--app-muted, #8c9b7e); font-size: 11px; line-height: 1.9; }
.maintenance-card > nav { display: flex; flex-direction: column; gap: 4px; margin: 0 -8px 22px; }
.maintenance-card nav > a { display: flex; align-items: center; gap: 10px; padding: 12px 8px; border: 1px solid transparent; border-radius: 7px; color: var(--app-muted, #87987b); text-decoration: none; transition: background .2s, color .2s; }
.maintenance-card nav > a.active, .maintenance-card nav > a:hover { border-color: var(--app-line, #e1e9d7); background: var(--app-bg, #f4f8ed); color: var(--app-green, #287a57); }
.maintenance-card nav > a > svg { flex-shrink: 0; }
.maintenance-card nav > a > svg:last-child { margin-left: auto; opacity: .6; }
.maintenance-card nav strong, .maintenance-card nav small { display: block; }
.maintenance-card nav strong { color: var(--app-text, #4a6140); font-size: 11px; font-weight: 500; line-height: 1.7; }
.maintenance-card nav a.active strong { color: var(--app-green, #287a57); }
.maintenance-card nav small { margin-top: 4px; color: var(--app-muted, #9aa78d); font-size: 9px; line-height: 1.7; }
.maintenance-note { display: flex; align-items: center; gap: 12px; margin: 0 -20px; padding: 18px 25px; border-top: 1px solid var(--app-line, #e5ecdc); background: var(--app-bg, #f7faf1); color: var(--app-muted, #8e9f80); font-size: 10px; line-height: 1.9; }
.maintenance-note > svg { color: #9cb484; }
.explore-again { display: flex; align-items: center; justify-content: center; gap: 7px; margin-top: 17px; color: var(--app-muted, #8a9c78); text-decoration: none; font-size: 10px; line-height: 1.8; }
.explore-again:hover { color: var(--app-green, #287a57); }
a:focus-visible { outline: 2px solid var(--app-green, #287a57); outline-offset: 4px; }
@media (max-width: 1050px) { .document-layout { grid-template-columns: minmax(0, 1fr) 260px; gap: 22px; } .document-sheet { padding: 29px; } .maintenance-card { padding-right: 17px; padding-left: 17px; } .maintenance-note { margin-right: -17px; margin-left: -17px; } }
@media (max-width: 800px) { .document-page { width: calc(100% - 40px); margin-top: 23px; } .document-layout { grid-template-columns: minmax(0, 1fr); gap: 24px; } .document-sidebar { position: static; } .maintenance-card { padding: 24px 25px 0; } .maintenance-card > nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px 15px; } .maintenance-note { margin-right: -25px; margin-left: -25px; } .maintenance-card > p > br, .maintenance-note > span > br { display: none; } }
@media (max-width: 540px) { .document-page { width: calc(100% - 32px); margin-top: 18px; } .document-topline { margin-bottom: 17px; } .document-topline > span { display: none; } .document-sheet { padding: 23px 20px; } .document-eyebrow { margin-bottom: 18px; } .eyebrow-english { font-size: 7px; letter-spacing: 1.2px; } .maintenance-card { padding: 23px 20px 0; } .maintenance-card > nav { grid-template-columns: minmax(0, 1fr); } .maintenance-note { margin-right: -20px; margin-left: -20px; } }
</style>
