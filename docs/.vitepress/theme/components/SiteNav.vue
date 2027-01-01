<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, useRoute, withBase } from 'vitepress'
import { categories as catalogCategories } from '../composables/catalog'
import { colorForKey } from '../composables/colors'
import { useThemeTransition } from '../composables/useThemeTransition'
import '../styles/theme-transition.css'
import Icon from './Icon.vue'

defineEmits<{ search: [] }>()
const { isDark } = useData()
const { transitioning, toggleTheme } = useThemeTransition(isDark)
const route = useRoute()
const navRoot = ref<HTMLElement | null>(null)
const desktopCategory = ref<HTMLElement | null>(null)
const categoryButton = ref<HTMLButtonElement | null>(null)
const mobileButton = ref<HTMLButtonElement | null>(null)
const categoryOpen = ref(false)
const mobileOpen = ref(false)
const categoryDetails: Record<string, { icon: string; note: string }> = {
  '效率工具': { icon: 'bolt', note: '让每一天井井有条' },
  '开发工具': { icon: 'code', note: '从灵感到下一次交付' },
  '设计创作': { icon: 'image', note: '把好想法变成作品' },
  '影音娱乐': { icon: 'play', note: '留一点时间给自己' },
  '系统增强': { icon: 'monitor', note: '让设备更懂你的习惯' },
}
const categories = catalogCategories.filter(name => name !== '全部应用').map(name => ({
  name,
  ...(categoryDetails[name] || { icon: 'folder', note: '发现更多值得留下的工具' }),
}))

function isActive(path: string) {
  const current = route.path.replace(/\.html$/, '').replace(/\/$/, '')
  const target = withBase(path).replace(/\/$/, '')
  return path === '/' ? current === target : current.startsWith(target)
}
function closeMenus() { categoryOpen.value = false; mobileOpen.value = false }
function onEscape() {
  const insideCategory = Boolean(desktopCategory.value?.contains(document.activeElement))
  const focusTarget = insideCategory ? categoryButton.value : mobileOpen.value ? mobileButton.value : null
  closeMenus()
  focusTarget?.focus()
}
function onOutside(event: Event) {
  const target = event.target
  if (!(target instanceof Node)) return
  // The category popup owns only its trigger and list, not the entire header.
  if (categoryOpen.value && !desktopCategory.value?.contains(target)) categoryOpen.value = false
  if (mobileOpen.value && !navRoot.value?.contains(target)) mobileOpen.value = false
}
let mobileQuery: MediaQueryList | undefined
onMounted(() => {
  document.addEventListener('pointerdown', onOutside, true)
  document.addEventListener('focusin', onOutside)
  mobileQuery = window.matchMedia('(max-width: 800px)')
  mobileQuery.addEventListener('change', closeMenus)
})
watch(() => route.path, closeMenus)
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('pointerdown', onOutside, true)
    document.removeEventListener('focusin', onOutside)
  }
  mobileQuery?.removeEventListener('change', closeMenus)
})
</script>

<template>
  <header ref="navRoot" class="site-header" @keydown.esc.stop.prevent="onEscape">
    <div class="nav-inner">
      <a class="site-brand" :href="withBase('/')" aria-label="应用集首页" @click="closeMenus">
        <img :src="withBase('/favicon.svg')" alt="" width="34" height="34" />
        <span class="brand-wordmark">应用集<span class="brand-english">APPHUB</span></span>
      </a>
      <nav class="desktop-nav" aria-label="主导航">
        <a :href="withBase('/')" :class="{ active: isActive('/') }" :aria-current="isActive('/') ? 'page' : undefined">发现</a>
        <div ref="desktopCategory" class="category-nav">
          <button ref="categoryButton" class="category-toggle" type="button" :class="{ active: isActive('/explore') }" :aria-expanded="categoryOpen" aria-controls="desktop-categories" @click="categoryOpen = !categoryOpen">应用分类<Icon name="chevron-down" :size="13" :class="{ rotated: categoryOpen }" /></button>
          <div v-if="categoryOpen" id="desktop-categories" class="category-dropdown">
            <span class="dropdown-eyebrow">为每一种需要，找到好工具</span>
            <a v-for="category in categories" :key="category.name" :style="{ '--category-color': colorForKey(category.name) }" :href="withBase('/explore') + '?category=' + encodeURIComponent(category.name)" @click="closeMenus"><span class="category-icon"><Icon :name="category.icon" :size="18" /></span><span><strong>{{ category.name }}</strong><small>{{ category.note }}</small></span><Icon name="chevron-right" :size="13" /></a>
          </div>
        </div>
        <a :href="withBase('/collections')" :class="{ active: isActive('/collections') }" :aria-current="isActive('/collections') ? 'page' : undefined">精选专题<span class="tiny-spark">✦</span></a>
        <a :href="withBase('/tags')" :class="{ active: isActive('/tags') }" :aria-current="isActive('/tags') ? 'page' : undefined">标签云</a>
      </nav>
      <div class="nav-actions">
        <button type="button" class="nav-search" aria-label="搜索应用，快捷键 Control K 或 Command K" @click="$emit('search'); closeMenus()"><Icon name="search" :size="16" /><span>搜索好应用…</span><kbd>Ctrl K</kbd></button>
        <span class="action-divider"></span>
        <button type="button" class="icon-button theme-button" :class="{ 'is-switching': transitioning }" :aria-label="isDark ? '切换浅色模式' : '切换深色模式'" :title="isDark ? '切换浅色模式' : '切换深色模式'" :aria-pressed="isDark" :aria-disabled="transitioning || undefined" :aria-busy="transitioning" @click="toggleTheme"><Icon :name="isDark ? 'moon' : 'sun'" :size="18" /></button>
        <a class="favorites-link" :href="withBase('/favorites')" aria-label="我的收藏" :class="{ 'is-active': isActive('/favorites') }" @click="closeMenus"><Icon name="heart" :size="17" /><span>我的收藏</span></a>
        <button ref="mobileButton" type="button" class="icon-button mobile-toggle" :aria-expanded="mobileOpen" aria-controls="mobile-navigation" :aria-label="mobileOpen ? '关闭导航菜单' : '打开导航菜单'" @click="mobileOpen = !mobileOpen"><Icon :name="mobileOpen ? 'close' : 'menu'" :size="21" /></button>
      </div>
    </div>
    <nav v-if="mobileOpen" id="mobile-navigation" class="mobile-nav" aria-label="移动端导航">
      <a :href="withBase('/')" @click="closeMenus">发现好应用<Icon name="arrow-up-right" :size="16" /></a>
      <div class="mobile-categories"><a v-for="category in categories" :key="category.name" :href="withBase('/explore') + '?category=' + encodeURIComponent(category.name)" @click="closeMenus"><Icon :name="category.icon" :size="16" />{{ category.name }}</a></div>
      <a :href="withBase('/collections')" @click="closeMenus">精选专题<Icon name="arrow-up-right" :size="16" /></a>
      <a :href="withBase('/tags')" @click="closeMenus">标签云<Icon name="tag" :size="16" /></a>
      <a :href="withBase('/favorites')" @click="closeMenus">我的收藏<Icon name="heart" :size="16" /></a>
    </nav>
  </header>
</template>

<style scoped>
.site-header { position: sticky; top: 0; z-index: 40; border-top: 2px solid transparent; border-bottom: 1px solid var(--app-line); background: color-mix(in srgb,var(--app-surface) 91%,transparent); backdrop-filter: blur(18px); box-shadow: 0 4px 24px #6951a306; }
.site-header::before { position: absolute; top: -2px; left: 0; right: 0; height: 2px; background: var(--app-gradient); content: ''; }
.nav-inner { display: flex; align-items: center; width: calc(100% - 64px); max-width: 1320px; height: 73px; margin: 0 auto; gap: 48px; }
.site-brand { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; color: var(--app-text, #25372e); text-decoration: none; }
.site-brand > img { display: block; width: 34px; height: 34px; }
.brand-wordmark { display: flex; align-items: center; gap: 9px; white-space: nowrap; font-size: 22px; font-weight: 750; letter-spacing: -1px; }
.brand-english { padding-top: 3px; color: var(--app-muted, #8a958e); font-size: 9px; font-weight: 500; letter-spacing: 1.5px; }
.desktop-nav { display: flex; height: 100%; align-items: center; gap: 29px; }
.desktop-nav > a, .category-toggle { display: flex; height: 100%; position: relative; align-items: center; gap: 5px; padding: 0; border: 0; background: none; color: var(--app-muted, #69776e); white-space: nowrap; text-decoration: none; font-family: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: color .2s; }
.desktop-nav > a:hover, .desktop-nav > a.active, .category-toggle:hover, .category-toggle.active { color: var(--app-green, #287a57); }
.desktop-nav > a.active::after { position: absolute; right: 4px; bottom: 14px; left: 4px; height: 2px; border-radius: 2px; background: var(--app-green, #287a57); content: ''; }
.tiny-spark { align-self: center; margin-top: -12px; color: #cf9b55; font-size: 10px; }
.category-nav { height: 100%; position: relative; }
.category-toggle > svg { transition: transform .2s; }
.category-toggle > svg.rotated { transform: rotate(180deg); }
.category-dropdown { position: absolute; top: calc(100% - 7px); left: -25px; width: 275px; padding: 17px 10px 10px; border: 1px solid var(--app-line, #e6e9e3); border-radius: 12px; background: var(--app-surface, #fff); box-shadow: 0 14px 45px #15342516; }
.dropdown-eyebrow { display: block; padding: 0 10px 11px; color: var(--app-muted, #8a958e); font-size: 10px; letter-spacing: .2px; }
.category-dropdown > a { display: flex; align-items: center; gap: 11px; padding: 10px; border-radius: 7px; color: var(--app-text, #25372e); text-decoration: none; }
.category-dropdown > a:hover { background: var(--app-bg, #f5f7f3); }
.category-dropdown > a > svg { margin-left: auto; color: var(--app-muted, #8a958e); }
.category-icon { display: grid; width: 33px; height: 33px; flex-shrink: 0; place-items: center; border-radius: 10px; background: color-mix(in srgb,var(--category-color) 12%,var(--app-surface)); color: var(--category-color); }
.category-dropdown strong, .category-dropdown small { display: block; line-height: 1.6; }
.category-dropdown strong { font-size: 12px; font-weight: 500; }
.category-dropdown small { color: var(--app-muted, #8a958e); font-size: 10px; }
.nav-actions { display: flex; align-items: center; gap: 14px; margin-left: auto; }
.nav-search { display: flex; width: 189px; height: 33px; align-items: center; gap: 8px; padding: 0 10px; border: 1px solid var(--app-line, #e6e9e3); border-radius: 7px; background: var(--app-bg, #f7f8f5); color: var(--app-muted, #8a958e); font-family: inherit; font-size: 11px; cursor: pointer; }
.nav-search kbd { margin-left: auto; padding: 0 4px; border: 1px solid var(--app-line, #e2e7df); border-radius: 3px; background: var(--app-surface, #fff); color: var(--app-muted, #8a958e); font-family: inherit; font-size: 9px; line-height: 18px; }
.nav-search:hover { border-color: var(--app-green, #287a57); }
.action-divider { width: 1px; height: 20px; background: var(--app-line, #e6e9e3); }
.icon-button { display: grid; width: 28px; height: 32px; place-items: center; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--app-muted, #69776e); cursor: pointer; }
.icon-button:hover { color: var(--app-green, #287a57); background: var(--app-bg, #f5f7f3); }
.theme-button.is-switching { cursor: progress; }
.favorites-link { display: flex; align-items: center; gap: 7px; color: var(--app-muted, #69776e); white-space: nowrap; text-decoration: none; font-size: 12px; }
.favorites-link:hover, .favorites-link.is-active { color: var(--app-green, #287a57); }
.mobile-toggle, .mobile-nav { display: none; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--app-green, #287a57); outline-offset: 4px; }
@media (max-width: 1180px) { .nav-inner { gap: 30px; } .desktop-nav { gap: 21px; } .brand-english { display: none; } .nav-search { width: 166px; } .nav-actions { gap: 11px; } }
@media (max-width: 960px) { .nav-inner { gap: 24px; } .desktop-nav { gap: 20px; } .favorites-link > span { display: none; } .nav-search { width: 148px; } }
@media (max-width: 800px) { .nav-inner { width: calc(100% - 40px); height: 64px; } .desktop-nav, .action-divider, .favorites-link { display: none; } .mobile-toggle { display: grid; } .nav-actions { gap: 10px; } .nav-search { width: 164px; } .mobile-nav { display: block; padding: 8px 20px 20px; border-top: 1px solid var(--app-line, #e6e9e3); background: var(--app-surface, #fff); } .mobile-nav > a { display: flex; align-items: center; justify-content: space-between; padding: 12px 5px; color: var(--app-text, #25372e); text-decoration: none; font-size: 13px; } .mobile-categories { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; padding: 4px 0 12px; } .mobile-categories a { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 11px 5px; border-radius: 7px; background: var(--app-bg, #f5f7f3); color: var(--app-muted, #69776e); text-decoration: none; font-size: 11px; } }
@media (max-width: 480px) { .nav-inner { width: calc(100% - 32px); } .site-brand { gap: 8px; } .brand-wordmark { font-size: 20px; } .site-brand > img { width: 30px; height: 30px; } .nav-search { width: 30px; height: 32px; padding: 0; border: 0; background: transparent; justify-content: center; } .nav-search > span, .nav-search kbd { display: none; } .nav-actions { gap: 8px; } }
</style>
