<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import Icon from './Icon.vue'

const props = withDefaults(defineProps<{
  code?: string
  src?: string
  title?: string
  height?: number | string
}>(), { code: '', src: '', title: '交互演示', height: 320 })

const frameKey = ref(0)
const loading = ref(true)
const showCode = ref(false)
const hasCode = computed(() => Boolean(props.code.trim()))
const hasContent = computed(() => hasCode.value || Boolean(props.src.trim()))
const resolvedSrc = computed(() => props.src.startsWith('/') && !props.src.startsWith('//') ? withBase(props.src) : props.src)
const frameHeight = computed(() => typeof props.height === 'number' ? props.height + 'px' : /^\d+$/.test(props.height) ? props.height + 'px' : props.height)
const objectUrls: string[] = []

watch(() => [props.code, props.src], () => { loading.value = true })
function refresh() {
  loading.value = true
  frameKey.value++
}
function escapeAttribute(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
function openPreview() {
  if (!hasContent.value) return
  if (!hasCode.value) {
    window.open(resolvedSrc.value, '_blank', 'noopener,noreferrer')
    return
  }
  // A separate preview retains the same iframe sandbox as the embedded view.
  const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escapeAttribute(props.title) + '</title><style>html,body{margin:0;height:100%;background:#f7f8f5}iframe{display:block;width:100%;height:100%;border:0}</style></head><body><iframe title="' + escapeAttribute(props.title) + '" sandbox="allow-scripts allow-forms allow-popups allow-downloads" srcdoc="' + escapeAttribute(props.code) + '"></iframe></body></html>'
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  objectUrls.push(url)
  window.open(url, '_blank', 'noopener,noreferrer')
}
onBeforeUnmount(() => objectUrls.forEach(url => URL.revokeObjectURL(url)))
</script>

<template>
  <section class="html-embed" :aria-label="title">
    <div class="embed-toolbar">
      <span class="embed-title"><span class="embed-status" :class="{ ready: hasContent && !loading }"></span>{{ title }}</span>
      <div v-if="hasContent" class="embed-actions">
        <button v-if="hasCode" type="button" :aria-expanded="showCode" :class="{ active: showCode }" :title="showCode ? '收起源代码' : '查看源代码'" @click="showCode = !showCode"><Icon name="code" :size="15" /><span class="control-label">{{ showCode ? '收起代码' : '源代码' }}</span></button>
        <button type="button" title="重新加载演示" aria-label="重新加载演示" @click="refresh"><Icon name="refresh" :size="15" /></button>
        <button type="button" title="在新窗口中查看" aria-label="在新窗口中查看" @click="openPreview"><Icon name="external" :size="15" /></button>
      </div>
    </div>
    <div v-if="hasContent" class="embed-frame-wrap" :style="{ minHeight: frameHeight }" :aria-busy="loading">
      <div v-if="loading" class="embed-loading" role="status"><span class="loading-dot"></span>正在加载演示</div>
      <iframe :key="frameKey" :srcdoc="hasCode ? code : undefined" :src="hasCode ? undefined : resolvedSrc" :title="title" :style="{ height: frameHeight }" sandbox="allow-scripts allow-forms allow-popups allow-downloads" loading="lazy" referrerpolicy="no-referrer" @load="loading = false"></iframe>
    </div>
    <div v-else class="embed-empty"><Icon name="code" :size="28" /><strong>在这里展示你的 HTML</strong><span>通过 code 传入代码，或通过 src 引用 HTML 文件。</span></div>
    <div v-if="showCode && hasCode" class="embed-source"><div class="source-label">HTML SOURCE</div><pre><code>{{ code }}</code></pre></div>
  </section>
</template>

<style scoped>
.html-embed { margin: 28px 0; overflow: hidden; border: 1px solid var(--app-border, #e0e7e1); border-radius: 12px; background: var(--app-surface, #fff); }
.embed-toolbar { display: flex; min-height: 48px; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 14px; border-bottom: 1px solid var(--app-border, #e5e9e4); background: var(--app-bg, #f7f8f5); }
.embed-title { display: flex; min-width: 0; align-items: center; gap: 8px; color: var(--app-text, #273b30); font-size: 12px; font-weight: 600; line-height: 1.5; }
.embed-status { width: 7px; height: 7px; flex-shrink: 0; border-radius: 50%; background: #b9c1ba; }
.embed-status.ready { background: var(--app-accent, #328863); box-shadow: 0 0 0 3px #32886312; }
.embed-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
.embed-actions button { display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 28px; min-height: 28px; padding: 4px 6px; border: 0; border-radius: 5px; background: transparent; color: var(--app-text-secondary, #69736d); font-family: inherit; font-size: 11px; cursor: pointer; transition: color .2s, background .2s; }
.embed-actions button:hover, .embed-actions button.active { background: var(--app-accent-soft, #e6f0e9); color: var(--app-accent-ink, #a4486c); }
.embed-actions button:focus-visible { outline: 2px solid var(--app-accent-ink, #a4486c); outline-offset: 2px; }
.embed-frame-wrap { position: relative; background: #fff; }
.embed-frame-wrap iframe { display: block; position: relative; width: 100%; border: 0; background: transparent; }
.embed-loading { display: flex; position: absolute; inset: 0; align-items: center; justify-content: center; gap: 8px; color: var(--app-text-secondary, #69736d); font-size: 12px; }
.loading-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--app-accent, #328863); animation: embed-pulse 1s infinite alternate; }
.embed-empty { display: flex; min-height: 200px; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 32px 20px; color: var(--app-text-secondary, #69736d); text-align: center; }
.embed-empty > svg { color: var(--app-accent-ink, #a4486c); }
.embed-empty > strong { color: var(--app-text, #273b30); font-size: 14px; font-weight: 500; }
.embed-empty > span { font-size: 12px; }
.embed-source { border-top: 1px solid var(--app-border, #e5e9e4); background: #14231c; }
.source-label { padding: 13px 18px 0; color: #83a793; font-size: 9px; font-weight: 600; letter-spacing: .16em; }
.embed-source pre { overflow: auto; max-height: 400px; margin: 0; padding: 14px 18px 18px; border: 0; border-radius: 0; background: transparent; color: #cce1d3; font-size: 12px; line-height: 1.7; }
.embed-source pre code { padding: 0; border-radius: 0; background: transparent; color: inherit; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: inherit; white-space: pre; }
@keyframes embed-pulse { to { opacity: .25; } }
@media (max-width: 480px) { .control-label { display: none; } .embed-toolbar { padding: 8px 10px; } }
@media (prefers-reduced-motion: reduce) { .loading-dot { animation: none; } }
</style>
