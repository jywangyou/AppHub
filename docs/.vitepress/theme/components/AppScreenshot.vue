<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { withBase } from 'vitepress'
import Icon from './Icon.vue'

const props = withDefaults(defineProps<{ src: string; alt?: string; caption?: string }>(), { alt: '软件界面截图', caption: '' })
const resolvedSrc = computed(() => props.src.startsWith('/') && !props.src.startsWith('//') ? withBase(props.src) : props.src)
const isOpen = ref(false)
const dialog = ref<HTMLDialogElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)

async function openPreview() {
  isOpen.value = true
  await nextTick()
  dialog.value?.showModal()
}
function closePreview() {
  dialog.value?.close()
  isOpen.value = false
  trigger.value?.focus()
}
function closeOnBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) closePreview()
}
watch(isOpen, value => {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('app-screenshot-open', value)
})
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.documentElement.classList.remove('app-screenshot-open')
})
</script>

<template>
  <figure class="app-screenshot">
    <button ref="trigger" type="button" class="screenshot-trigger" :aria-label="'放大查看：' + alt" @click="openPreview">
      <img :src="resolvedSrc" :alt="alt" loading="lazy" decoding="async" />
      <span class="screenshot-expand"><Icon name="maximize" :size="16" /> 点击查看大图</span>
    </button>
    <figcaption v-if="caption">{{ caption }}</figcaption>
    <Teleport to="body">
      <dialog v-if="isOpen" ref="dialog" class="screenshot-dialog" :aria-label="alt" @click="closeOnBackdrop" @cancel.prevent="closePreview" @close="isOpen = false">
        <div class="screenshot-lightbox">
          <button type="button" class="lightbox-close" aria-label="关闭大图" @click="closePreview"><Icon name="close" :size="22" /></button>
          <img :src="resolvedSrc" :alt="alt" />
          <p v-if="caption">{{ caption }}</p>
        </div>
      </dialog>
    </Teleport>
  </figure>
</template>

<style scoped>
.app-screenshot { margin: 28px 0; }
.screenshot-trigger { display: block; position: relative; width: 100%; overflow: hidden; padding: 0; border: 1px solid var(--app-border, #e5e9e4); border-radius: 12px; background: var(--app-bg, #f7f8f5); cursor: zoom-in; }
.screenshot-trigger img { display: block; width: 100%; height: auto; margin: 0; transition: transform .35s; }
.screenshot-trigger:hover img { transform: scale(1.015); }
.screenshot-trigger:focus-visible { outline: 2px solid var(--app-primary-ink, #4b65a1); outline-offset: 4px; }
.screenshot-expand { display: flex; align-items: center; gap: 6px; position: absolute; right: 12px; bottom: 12px; padding: 6px 10px; border: 1px solid #ffffff30; border-radius: 6px; background: #20382be0; color: #fff; font-family: inherit; font-size: 11px; line-height: 20px; opacity: 0; transform: translateY(4px); transition: opacity .2s, transform .2s; }
.screenshot-trigger:hover .screenshot-expand, .screenshot-trigger:focus-visible .screenshot-expand { opacity: 1; transform: none; }
figcaption { margin-top: 10px; text-align: center; color: var(--app-text-secondary, #69736d); font-size: 12px; line-height: 1.7; }
.screenshot-dialog { position: fixed; inset: 0; width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh; margin: 0; padding: 56px 32px 32px; border: 0; background: transparent; color: #fff; overflow: auto; }
.screenshot-dialog[open] { display: flex; align-items: center; justify-content: center; }
.screenshot-dialog::backdrop { background: #0c1712e8; backdrop-filter: blur(8px); }
.screenshot-lightbox { position: relative; max-width: 1280px; max-height: 100%; margin: auto; }
.screenshot-lightbox > img { display: block; max-width: 100%; max-height: calc(100dvh - 130px); width: auto; height: auto; margin: auto; border-radius: 10px; object-fit: contain; }
.screenshot-lightbox > p { margin: 14px 0 0; color: #ffffffa3; text-align: center; font-size: 13px; }
.lightbox-close { position: absolute; right: 0; top: -42px; display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid #ffffff40; border-radius: 50%; background: #ffffff15; color: #fff; cursor: pointer; }
.lightbox-close:hover { background: #ffffff30; }
.lightbox-close:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
@media (max-width: 640px) { .screenshot-dialog { padding: 56px 12px 20px; } .screenshot-expand { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .screenshot-trigger img, .screenshot-expand { transition: none; } }
</style>

<style>
html.app-screenshot-open { overflow: hidden; }
</style>
