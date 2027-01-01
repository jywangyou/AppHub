<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { DownloadSource } from '../composables/downloads'
import AppIcon from './AppIcon.vue'
import Icon from './Icon.vue'

const props = defineProps<{ downloads: DownloadSource[] }>()
const available = computed(() => props.downloads.filter(source => source.url).length)
const feedback = ref('')
watch(() => props.downloads, () => { feedback.value = '' })

async function copyCode(source: DownloadSource, event: MouseEvent) {
  const button = event.currentTarget as HTMLButtonElement | null
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(source.code)
      feedback.value = source.name + '的提取码已复制'
      return
    }
  } catch { /* Keep the visible code available for manual copying. */ }
  const field = button?.parentElement?.querySelector('input')
  field?.focus()
  field?.select()
  feedback.value = '已选中提取码，请按 Ctrl+C（Mac 用 ⌘C），或长按复制'
}
</script>

<template>
  <section class="download-channels" aria-label="下载渠道">
    <div class="channels-heading"><h2>下载渠道</h2><span v-if="downloads.length">{{ available ? available + ' 个可用' : '等待补充链接' }}</span></div>
    <div v-if="downloads.length" class="channel-list">
      <div v-for="(source, index) in downloads" :key="source.channel + '-' + index" class="channel-item" :class="{ 'is-pending': !source.url }">
        <div class="channel-main">
          <span class="channel-icon"><AppIcon v-if="source.icon" :icon="source.icon" :title="source.name" :size="28" /><Icon v-else :name="source.channel === 'official' ? 'globe' : 'download'" :size="21" /></span>
          <div class="channel-copy"><strong>{{ source.name }}</strong><span>{{ !source.url ? '下载链接待补充' : source.channel === 'quark' ? '网盘分享链接' : source.channel === 'official' ? '软件官网入口' : '获取软件资源' }}</span></div>
          <a v-if="source.url" class="channel-action" :href="source.url" target="_blank" rel="noopener noreferrer" :aria-label="'通过' + source.name + '获取'">前往获取<Icon name="arrow-up-right" :size="12" /></a>
          <span v-else class="channel-pending">待补充</span>
        </div>
        <div v-if="source.url && source.code" class="channel-code"><label :for="'download-code-' + index">提取码</label><input :id="'download-code-' + index" :value="source.code" readonly :aria-label="source.name + '提取码'" @focus="($event.target as HTMLInputElement).select()" /><button type="button" :aria-label="'复制' + source.name + '提取码'" @click="copyCode(source, $event)"><Icon name="copy" :size="12" />复制</button></div>
      </div>
    </div>
    <p v-else class="channels-empty"><Icon name="download" :size="18" />下载入口待补充</p>
    <p v-if="feedback" class="copy-feedback" role="status" aria-live="polite">{{ feedback }}</p>
    <p class="channels-note">{{ available ? '请以对应下载页面的版本与资源说明为准。' : '链接补充后，即可通过对应渠道获取资源。' }}</p>
  </section>
</template>

<style scoped>
.download-channels { margin-top: 22px; }
.channels-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.channels-heading h2 { margin: 0; color: var(--app-text); font-size: 11px; font-weight: 650; }
.channels-heading > span { color: var(--app-muted); font-size: 9px; }
.channel-list { display: grid; gap: 9px; }
.channel-item { padding: 11px; border: 1px solid color-mix(in srgb, var(--app-primary, #9747ff) 17%, var(--app-line)); border-radius: 10px; background: var(--app-surface); }
.channel-main { display: flex; align-items: center; gap: 9px; }
.channel-icon { display: grid; width: 35px; height: 35px; flex: 0 0 auto; place-items: center; overflow: hidden; border-radius: 9px; background: var(--app-green-soft); color: var(--app-green); }
.channel-icon:has(img) { background: #fff; }
.channel-copy { min-width: 0; flex: 1; }
.channel-copy strong { display: block; overflow-wrap: anywhere; color: var(--app-text); font-size: 11px; font-weight: 650; line-height: 1.5; }
.channel-copy > span { display: block; margin-top: 2px; color: var(--app-muted); font-size: 9px; line-height: 1.6; }
.channel-action { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; gap: 3px; min-height: 29px; padding: 6px 8px; border: 1px solid var(--app-green); border-radius: 6px; background: var(--app-primary, #9747ff); color: var(--app-on-primary, #fff); font-size: 9px; font-weight: 550; text-decoration: none; transition: box-shadow .2s, transform .2s; }
.channel-action:hover { box-shadow: 0 3px 10px color-mix(in srgb, var(--app-primary, #9747ff) 23%, transparent); transform: translateY(-1px); }
.channel-pending { flex-shrink: 0; padding: 5px 7px; border: 1px dashed var(--app-line); border-radius: 6px; color: var(--app-muted); font-size: 9px; }
.is-pending { border-style: dashed; background: color-mix(in srgb, var(--app-green-soft) 35%, var(--app-surface)); }
.channel-code { display: flex; align-items: center; gap: 7px; margin-top: 9px; padding-top: 8px; border-top: 1px solid var(--app-line); color: var(--app-muted); font-size: 9px; }
.channel-code input { min-width: 0; width: 8ch; flex: 1; padding: 3px 5px; border: 1px solid var(--app-line); border-radius: 4px; outline-offset: 2px; background: var(--app-soft); color: var(--app-text); font-family: var(--app-mono); font-size: 10px; }
.channel-code button { display: inline-flex; align-items: center; gap: 4px; padding: 3px; color: var(--app-green); font-size: 9px; }
.channel-action:focus-visible, .channel-code button:focus-visible, .channel-code input:focus-visible { outline: 2px solid var(--app-green); outline-offset: 3px; }
.channels-empty { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 58px; margin: 0; padding: 12px; border: 1px dashed var(--app-line); border-radius: 9px; background: var(--app-bg); color: var(--app-muted); font-size: 11px; }
.channels-note, .copy-feedback { margin: 10px 0 0; color: var(--app-muted); font-size: 9px; line-height: 1.8; }
.copy-feedback { color: var(--app-green); }
@media (prefers-reduced-motion: reduce) { .channel-action { transition: none; transform: none; } }
</style>
