<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data as apps } from '../data/apps.data'
import Icon from './Icon.vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const router = useRouter()
const query = ref('')
const activeIndex = ref(0)
const searchInput = ref<HTMLInputElement | null>(null)
const dialogRoot = ref<HTMLElement | null>(null)
let previousFocus: HTMLElement | null = null
let previousOverflow = ''
let scrollLocked = false

const filtered = computed(() => {
  const text = query.value.trim().toLocaleLowerCase()
  if (!text) return apps.slice(0, 6)
  const terms = text.split(/\s+/)
  return apps.filter(app => {
    const searchText = [app.title, app.description, app.category, ...app.tags, ...app.platforms].join(' ').toLocaleLowerCase()
    return terms.every(term => searchText.includes(term))
  })
})
watch(query, () => { activeIndex.value = 0 })

function navigateToActive() {
  const app = filtered.value[activeIndex.value]
  if (!app) return
  emit('close')
  router.go(withBase(app.url))
}
function handleKeydown(event: KeyboardEvent) {
  if (!props.open) return
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'Escape') { event.preventDefault(); emit('close'); return }
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && event.target === searchInput.value) {
    event.preventDefault()
    const count = filtered.value.length
    if (!count) return
    activeIndex.value = (activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1) + count) % count
    nextTick(() => document.getElementById('app-search-result-' + activeIndex.value)?.scrollIntoView({ block: 'nearest' }))
    return
  }
  if (event.key === 'Enter' && event.target === searchInput.value) { event.preventDefault(); navigateToActive(); return }
  if (event.key !== 'Tab') return
  const focusable = dialogRoot.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]')
  if (!focusable?.length) { event.preventDefault(); return }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
}
function unlockScroll() {
  if (!scrollLocked || typeof document === 'undefined') return
  document.body.style.overflow = previousOverflow
  scrollLocked = false
}
watch(() => props.open, async value => {
  if (typeof document === 'undefined') return
  if (value) {
    query.value = ''
    activeIndex.value = 0
    previousFocus = document.activeElement as HTMLElement | null
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    scrollLocked = true
    document.addEventListener('keydown', handleKeydown)
    await nextTick()
    if (props.open) searchInput.value?.focus()
  } else {
    unlockScroll()
    document.removeEventListener('keydown', handleKeydown)
    previousFocus?.focus()
  }
}, { immediate: true })
onBeforeUnmount(() => {
  unlockScroll()
  if (typeof document !== 'undefined') document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="search-modal">
      <div v-if="open" class="search-overlay" @click.self="$emit('close')">
        <section ref="dialogRoot" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title" class="search-dialog">
          <h2 id="search-dialog-title" class="visually-hidden">搜索好应用</h2>
          <div class="search-input-row">
            <Icon name="search" :size="22" />
            <input ref="searchInput" v-model="query" aria-label="搜索应用名称、功能或标签" placeholder="搜索应用名称、功能或标签…" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-autocomplete="list" :aria-activedescendant="filtered.length ? 'app-search-result-' + activeIndex : undefined" aria-controls="app-search-results" />
            <button v-if="query" type="button" class="clear-query" aria-label="清空搜索" @click="query = ''; searchInput?.focus()"><Icon name="close" :size="16" /></button>
            <button type="button" class="escape-button" aria-label="关闭搜索" @click="$emit('close')">ESC</button>
          </div>
          <div class="search-section-label"><span>{{ query.trim() ? '搜索结果' : '从这些好工具开始' }}</span><span v-if="query.trim()">{{ filtered.length }} 款应用</span><Icon v-else name="sparkles" :size="13" /></div>
          <div id="app-search-results" class="search-results" role="listbox" aria-label="应用搜索结果">
            <a v-for="(app, index) in filtered" :id="'app-search-result-' + index" :key="app.id" :href="withBase(app.url)" class="search-result" :class="{ selected: index === activeIndex }" role="option" :aria-selected="index === activeIndex" @mouseenter="activeIndex = index" @focus="activeIndex = index" @click="$emit('close')">
              <span class="result-icon" :style="{ background: app.accent + '12' }"><AppIcon :icon="app.icon" :title="app.title" :size="31" /></span>
              <span class="result-copy"><strong>{{ app.title }}<span class="result-category">{{ app.category }}</span></strong><span class="result-description">{{ app.description }}</span></span>
              <Icon class="result-arrow" name="arrow-up-right" :size="18" />
            </a>
            <div v-if="!filtered.length" class="search-empty"><span class="empty-search-icon"><Icon name="search" :size="29" /></span><strong>还没有找到这款应用</strong><p>试试更短的名称，或搜索「效率」「开源」等标签。</p><button type="button" @click="query = ''; searchInput?.focus()">看看推荐应用<Icon name="arrow-right" :size="14" /></button></div>
          </div>
          <div class="search-footer"><span><kbd>↑</kbd><kbd>↓</kbd> 选择<span class="footer-separator"></span><kbd>↵</kbd> 打开应用</span><span class="search-footer-note">总有一个工具，刚好适合你</span></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.search-overlay { position: fixed; inset: 0; z-index: 100; display: flex; justify-content: center; align-items: flex-start; padding: min(15vh, 140px) 20px 30px; background: #152b2266; backdrop-filter: blur(6px); overflow-y: auto; }
.search-dialog { width: 600px; max-width: 100%; overflow: hidden; border: 1px solid var(--app-line, #e5e9e2); border-radius: 16px; background: var(--app-surface, #fff); box-shadow: 0 24px 90px #11291d30; }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
.search-input-row { display: flex; align-items: center; gap: 13px; padding: 21px 23px; border-bottom: 1px solid var(--app-line, #e5e9e2); color: var(--app-green, #287a57); }
.search-input-row input { display: block; width: 100%; min-width: 0; padding: 0; border: 0; outline: none; background: transparent; color: var(--app-text, #25372e); font-family: inherit; font-size: 15px; line-height: 24px; }
.search-input-row input::placeholder { color: var(--app-muted, #8a958e); }
.escape-button { padding: 3px 5px; border: 1px solid var(--app-line, #e5e9e2); border-radius: 4px; background: var(--app-bg, #f7f8f5); color: var(--app-muted, #89958b); font-family: inherit; font-size: 9px; line-height: 17px; cursor: pointer; }
.clear-query { display: grid; width: 23px; height: 23px; place-items: center; padding: 0; border: 0; border-radius: 50%; background: var(--app-bg, #f7f8f5); color: var(--app-muted, #89958b); cursor: pointer; }
.search-section-label { display: flex; align-items: center; justify-content: space-between; padding: 18px 23px 9px; color: var(--app-muted, #89958b); font-size: 10px; letter-spacing: .3px; }
.search-results { max-height: min(420px, 52vh); overflow-y: auto; padding: 0 10px 12px; overscroll-behavior: contain; }
.search-result { display: flex; align-items: center; gap: 13px; padding: 13px 12px; border: 1px solid transparent; border-radius: 9px; color: var(--app-text, #25372e); text-decoration: none; transition: background .15s, border-color .15s; }
.search-result.selected, .search-result:hover { border-color: color-mix(in srgb, var(--app-green, #287a57) 13%, transparent); background: var(--app-bg, #f5f8f3); }
.result-icon { display: grid; width: 46px; height: 46px; flex-shrink: 0; place-items: center; border-radius: 11px; }
.result-icon img { display: block; width: 31px; height: 31px; object-fit: contain; }
.result-copy { display: block; min-width: 0; }
.result-copy > strong { display: flex; align-items: center; gap: 10px; margin-bottom: 5px; font-size: 13px; font-weight: 600; line-height: 1.5; }
.result-category { padding: 1px 5px; border: 1px solid var(--app-line, #e5e9e2); border-radius: 4px; color: var(--app-muted, #89958b); font-size: 9px; font-weight: 400; white-space: nowrap; }
.result-description { display: block; overflow: hidden; color: var(--app-muted, #7e8a80); font-size: 11px; line-height: 1.7; white-space: nowrap; text-overflow: ellipsis; }
.result-arrow { flex-shrink: 0; margin-left: auto; color: var(--app-muted, #a5b1a6); }
.search-result.selected .result-arrow { color: var(--app-green, #287a57); }
.search-empty { display: flex; min-height: 230px; flex-direction: column; align-items: center; justify-content: center; padding: 20px; text-align: center; }
.empty-search-icon { display: grid; width: 61px; height: 61px; place-items: center; margin-bottom: 16px; border-radius: 50%; background: var(--app-bg, #f3f6ef); color: var(--app-green, #287a57); }
.search-empty > strong { color: var(--app-text, #25372e); font-size: 15px; font-weight: 600; }
.search-empty > p { margin: 10px 0 18px; color: var(--app-muted, #89958b); font-size: 12px; line-height: 1.7; }
.search-empty > button { display: flex; align-items: center; gap: 6px; padding: 7px 13px; border: 1px solid var(--app-line, #dfe8dd); border-radius: 6px; background: var(--app-bg, #f3f6ef); color: var(--app-green, #287a57); font-family: inherit; font-size: 11px; cursor: pointer; }
.search-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 22px; border-top: 1px solid var(--app-line, #e5e9e2); background: var(--app-bg, #f7f8f5); color: var(--app-muted, #89958b); font-size: 10px; }
.search-footer > span:first-child { display: flex; align-items: center; gap: 4px; }
.search-footer kbd { display: inline-grid; width: 17px; height: 18px; place-items: center; border: 1px solid var(--app-line, #e0e6dc); border-radius: 3px; background: var(--app-surface, #fff); color: var(--app-muted, #89958b); font-size: 10px; font-family: inherit; }
.footer-separator { width: 10px; }
.search-modal-enter-active, .search-modal-leave-active { transition: opacity .18s ease; }
.search-modal-enter-active .search-dialog, .search-modal-leave-active .search-dialog { transition: transform .18s ease; }
.search-modal-enter-from, .search-modal-leave-to { opacity: 0; }
.search-modal-enter-from .search-dialog, .search-modal-leave-to .search-dialog { transform: translateY(-8px); }
button:focus-visible, a:focus-visible { outline: 2px solid var(--app-green, #287a57); outline-offset: -2px; }
@media (max-width: 600px) { .search-overlay { padding: 75px 12px 25px; } .search-input-row { padding: 18px 17px; gap: 10px; } .search-input-row input { font-size: 13px; } .search-section-label { padding-right: 18px; padding-left: 18px; } .search-result { gap: 10px; padding: 11px 8px; } .result-icon { width: 40px; height: 40px; } .result-icon img { width: 28px; height: 28px; } .result-copy > strong { font-size: 12px; } .result-category { font-size: 8px; } .search-footer-note { display: none; } .search-footer { padding-right: 18px; padding-left: 18px; } }
@media (prefers-reduced-motion: reduce) { .search-modal-enter-active, .search-modal-leave-active, .search-modal-enter-active .search-dialog, .search-modal-leave-active .search-dialog { transition: none; } }
</style>
