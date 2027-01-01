<script setup lang="ts">
import { useRouter, withBase } from 'vitepress'
import { computed } from 'vue'
import { data as apps } from '../data/apps.data'
import { collections } from '../composables/catalog'
import AppCard from './AppCard.vue'
import Icon from './Icon.vue'

const router = useRouter()
const curatedCollections = computed(() => collections.map(collection => ({
  ...collection,
  apps: collection.ids.flatMap(id => {
    const app = apps.find(item => item.id === id)
    return app ? [app] : []
  }),
})))
const curatedAppCount = computed(() => new Set(curatedCollections.value.flatMap(collection => collection.apps.map(app => app.id))).size)
const browseTag = (tag: string) => router.go(withBase('/tags?tag=' + encodeURIComponent(tag)))
</script>

<template>
  <main id="main-content" class="page-container collections-page" tabindex="-1">
    <nav class="page-breadcrumb" aria-label="面包屑导航">
      <a :href="withBase('/')">首页</a>
      <Icon name="chevron-right" :size="12" />
      <span aria-current="page">精选专题</span>
    </nav>

    <header class="collections-header">
      <div class="collections-intro">
        <div class="collections-title-row">
          <h1>精选专题</h1>
          <span class="collections-total">{{ curatedCollections.length }} 个专题 <span aria-hidden="true">·</span> {{ curatedAppCount }} 款应用</span>
        </div>
        <p>从一个具体场景出发，找到一整套顺手的工具。</p>
      </div>
      <span class="collections-note"><Icon name="sparkles" :size="14" /> 为不同日常，认真挑选</span>
    </header>

    <nav class="collection-anchors" aria-label="专题目录">
      <a v-for="(collection, index) in curatedCollections" :key="collection.id" :href="'#' + collection.id" :class="'collection-tone-' + index % 3">
        <span class="anchor-symbol"><Icon :name="collection.icon" :size="19" /></span>
        <span class="anchor-copy"><strong>{{ collection.label }}</strong><span>{{ collection.apps.length }} 款精选应用</span></span>
        <Icon name="chevron-down" :size="15" class="anchor-arrow" />
      </a>
    </nav>

    <div class="collection-sections">
      <section v-for="(collection, index) in curatedCollections" :id="collection.id" :key="collection.id" class="collection-section" :class="'collection-tone-' + index % 3" :aria-labelledby="collection.id + '-title'" tabindex="-1">
        <div class="collection-heading">
          <span class="collection-symbol"><Icon :name="collection.icon" :size="23" /></span>
          <div class="collection-heading-copy">
            <span class="collection-label">专题 0{{ index + 1 }} <span aria-hidden="true">/</span> {{ collection.label }}</span>
            <h2 :id="collection.id + '-title'">{{ collection.title }}</h2>
            <p>{{ collection.subtitle }}</p>
          </div>
          <span class="collection-count"><strong>{{ collection.apps.length.toString().padStart(2, '0') }}</strong><span>款应用</span></span>
        </div>
        <div class="collection-grid">
          <AppCard v-for="app in collection.apps" :key="app.url" :app="app" @tag="browseTag" />
        </div>
      </section>
    </div>

    <section class="contribute-callout" aria-labelledby="contribute-title">
      <span class="contribute-icon"><Icon name="heart" :size="21" /></span>
      <div class="contribute-copy"><h2 id="contribute-title">好工具，也从你的分享开始。</h2><p>把你用过的宝藏应用，介绍给更多有同样需要的人。</p></div>
      <a :href="withBase('/guide/publishing')" class="button-secondary contribute-button">了解如何分享 <Icon name="arrow-up-right" :size="14" /></a>
    </section>
  </main>
</template>

<style scoped>
.collections-page { --collection-color: var(--app-brand-blue, #8fabf5); --collection-ink: var(--app-primary-ink, #3d5c9c); --collection-soft: var(--app-primary-soft, #eef3ff); padding-top: 26px; padding-bottom: 58px; }
.page-breadcrumb { display: flex; align-items: center; gap: 8px; color: var(--app-muted); font-size: 11px; line-height: 1.8; }
.page-breadcrumb a { color: inherit; transition: color .2s; }
.page-breadcrumb a:hover { color: var(--app-primary-ink); }
.page-breadcrumb > span { color: var(--app-text); }
.collections-header { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: 27px 0 23px; }
.collections-intro { min-width: 0; }
.collections-title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 17px; }
.collections-header h1 { margin: 0; color: var(--app-text); font-size: 29px; font-weight: 650; line-height: 1.4; letter-spacing: -.8px; }
.collections-total { display: inline-flex; align-items: center; gap: 8px; padding-left: 17px; border-left: 1px solid var(--app-line); color: var(--app-muted); font-size: 11px; line-height: 1.7; }
.collections-total > span { color: var(--app-primary-ink); }
.collections-header p { margin: 10px 0 0; color: var(--app-muted); font-size: 13px; line-height: 1.8; }
.collections-note { display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0; padding-bottom: 3px; color: var(--app-muted); font-size: 11px; line-height: 1.8; }
.collections-note svg { color: var(--app-accent-ink, #a14c72); }
.collection-anchors { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-bottom: 33px; }
.collection-anchors a { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 16px 18px; border: 1px solid color-mix(in srgb, var(--collection-color) 28%, var(--app-line)); border-radius: 13px; background: color-mix(in srgb, var(--collection-soft) 48%, var(--app-surface)); transition: transform .2s, border-color .2s, box-shadow .2s, background .2s; }
.collection-anchors a:hover { transform: translateY(-3px); border-color: color-mix(in srgb, var(--collection-color) 65%, var(--app-line)); background: var(--collection-soft); box-shadow: 0 6px 18px color-mix(in srgb, var(--collection-color) 13%, transparent); }
.anchor-symbol { display: grid; place-items: center; flex-shrink: 0; width: 37px; height: 37px; border: 1px solid color-mix(in srgb, var(--collection-color) 22%, transparent); border-radius: 10px; background: var(--app-surface); color: var(--collection-ink); }
.anchor-copy { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.anchor-copy strong { color: var(--app-text); font-size: 13px; font-weight: 600; line-height: 1.6; }
.anchor-copy > span { color: var(--app-muted); font-size: 10px; line-height: 1.6; }
.anchor-arrow { margin-left: auto; color: var(--collection-ink); transition: transform .2s; }
.collection-anchors a:hover .anchor-arrow { transform: translateY(2px); }
.collection-tone-1 { --collection-color: var(--app-brand-pink, #e88dae); --collection-ink: var(--app-accent-ink, #a14c72); --collection-soft: var(--app-accent-soft, #fceff4); }
.collection-tone-2 { --collection-color: color-mix(in srgb, var(--app-brand-blue, #8fabf5) 60%, var(--app-brand-pink, #e88dae)); --collection-ink: var(--app-primary-ink, #3d5c9c); --collection-soft: color-mix(in srgb, var(--app-primary-soft, #eef3ff) 60%, var(--app-accent-soft, #fceff4)); }
.collection-sections { display: flex; flex-direction: column; gap: 29px; }
.collection-section { min-width: 0; padding: 27px; border: 1px solid color-mix(in srgb, var(--collection-color) 22%, var(--app-line)); border-radius: 18px; background: linear-gradient(135deg, color-mix(in srgb, var(--collection-soft) 60%, var(--app-surface)), color-mix(in srgb, var(--collection-soft) 30%, var(--app-surface))); scroll-margin-top: 100px; }
.collection-heading { display: flex; align-items: center; gap: 16px; margin-bottom: 23px; }
.collection-symbol { display: grid; place-items: center; flex-shrink: 0; width: 51px; height: 51px; border: 1px solid color-mix(in srgb, var(--collection-color) 27%, transparent); border-radius: 15px; background: var(--app-surface); color: var(--collection-ink); }
.collection-heading-copy { min-width: 0; overflow-wrap: break-word; }
.collection-label { display: inline-flex; align-items: center; gap: 8px; color: var(--collection-ink); font-size: 10px; font-weight: 550; line-height: 1.6; letter-spacing: .4px; }
.collection-label > span { color: color-mix(in srgb, var(--collection-ink) 45%, var(--app-surface)); }
.collection-heading h2 { margin: 4px 0 6px; color: var(--app-text); font-size: 23px; font-weight: 650; line-height: 1.45; letter-spacing: -.5px; }
.collection-heading p { margin: 0; color: var(--app-muted); font-size: 12px; line-height: 1.8; }
.collection-count { display: flex; align-items: baseline; gap: 7px; margin-left: auto; padding-left: 15px; white-space: nowrap; color: var(--collection-ink); }
.collection-count strong { font-family: var(--app-mono, monospace); font-size: 25px; font-weight: 500; line-height: 1.3; letter-spacing: -1.5px; }
.collection-count > span { color: var(--app-muted); font-size: 10px; }
.collection-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.collection-grid > :deep(.app-card) { height: 100%; background: var(--app-surface); }
.contribute-callout { display: flex; align-items: center; gap: 16px; margin-top: 34px; padding: 24px 27px; border: 1px solid var(--app-line); border-radius: 15px; background: var(--app-surface); }
.contribute-icon { display: grid; place-items: center; flex-shrink: 0; width: 44px; height: 44px; border: 1px solid color-mix(in srgb, var(--app-brand-pink, #e88dae) 30%, transparent); border-radius: 13px; background: var(--app-accent-soft, #fceff4); color: var(--app-accent-ink, #a14c72); }
.contribute-copy { min-width: 0; }
.contribute-callout h2 { margin: 0 0 5px; color: var(--app-text); font-size: 15px; font-weight: 600; line-height: 1.7; }
.contribute-callout p { margin: 0; color: var(--app-muted); font-size: 12px; line-height: 1.8; }
.contribute-button { flex-shrink: 0; gap: 10px; margin-left: auto; padding: 9px 13px; border-radius: 9px; color: var(--app-primary-ink, #3d5c9c); font-size: 11px; white-space: nowrap; }
.contribute-button:hover { border-color: var(--app-brand-blue, #8fabf5); background: var(--app-primary-soft); }
.page-breadcrumb a:focus-visible, .collection-anchors a:focus-visible, .contribute-button:focus-visible, .collection-section:focus-visible { outline: 2px solid var(--app-primary-ink, #3d5c9c); outline-offset: 4px; }
@media (max-width: 1120px) {
  .collection-section { padding: 24px; }
  .collection-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
  .collection-anchors { gap: 11px; }
  .collection-anchors a { gap: 10px; padding: 15px; }
}
@media (max-width: 768px) {
  .collections-page { padding-top: 21px; padding-bottom: 40px; }
  .collections-header { align-items: flex-start; padding: 24px 0 21px; }
  .collections-header h1 { font-size: 26px; }
  .collections-header p { font-size: 12px; }
  .collections-note { display: none; }
  .collection-anchors { gap: 9px; margin-bottom: 25px; }
  .collection-anchors a { flex-wrap: wrap; gap: 9px; padding: 13px; }
  .anchor-symbol { width: 32px; height: 32px; border-radius: 9px; order: -2; }
  .anchor-copy { flex: 1 0 100%; gap: 3px; }
  .anchor-copy strong { font-size: 12px; }
  .anchor-copy > span { font-size: 10px; }
  .anchor-arrow { order: -1; }
  .collection-sections { gap: 23px; }
  .collection-section { padding: 21px; border-radius: 15px; }
  .collection-heading { gap: 13px; margin-bottom: 20px; }
  .collection-symbol { width: 44px; height: 44px; border-radius: 12px; }
  .collection-symbol > svg { width: 21px; height: 21px; }
  .collection-heading h2 { font-size: 21px; }
  .collection-heading p { font-size: 11px; }
  .collection-count { flex-direction: column; align-items: center; gap: 3px; padding-left: 3px; }
  .collection-count strong { font-size: 22px; }
  .collection-grid { gap: 16px; }
  .contribute-callout { flex-wrap: wrap; gap: 13px; margin-top: 26px; padding: 21px; }
  .contribute-copy { flex: 1; }
  .contribute-callout h2 { font-size: 14px; }
  .contribute-callout p { font-size: 11px; }
  .contribute-button { margin-left: 57px; }
}
@media (max-width: 520px) {
  .collections-title-row { gap: 11px; }
  .collections-header h1 { font-size: 25px; }
  .collections-total { gap: 6px; padding-left: 11px; font-size: 10px; }
  .collections-header p { max-width: 290px; font-size: 12px; }
  .collection-anchors { grid-template-columns: 1fr; gap: 8px; margin-bottom: 24px; }
  .collection-anchors a { flex-wrap: nowrap; gap: 11px; padding: 11px 13px; border-radius: 11px; }
  .anchor-symbol { order: initial; }
  .anchor-copy { flex: initial; flex-direction: row; align-items: center; flex-wrap: wrap; gap: 4px 12px; }
  .anchor-copy strong { font-size: 12px; }
  .anchor-copy > span { font-size: 10px; }
  .anchor-arrow { order: initial; }
  .collection-section { padding: 19px 15px 16px; border-radius: 14px; scroll-margin-top: 86px; }
  .collection-heading { align-items: flex-start; gap: 11px; margin-bottom: 18px; }
  .collection-symbol { width: 38px; height: 38px; border-radius: 11px; }
  .collection-symbol > svg { width: 19px; height: 19px; }
  .collection-label { gap: 6px; font-size: 9px; letter-spacing: .2px; }
  .collection-heading h2 { margin-top: 4px; font-size: 19px; }
  .collection-heading p { font-size: 11px; }
  .collection-count { display: none; }
  .collection-grid { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .contribute-callout { padding: 19px 16px; }
  .contribute-icon { width: 36px; height: 36px; border-radius: 11px; }
  .contribute-callout h2 { font-size: 13px; }
  .contribute-button { margin-left: 49px; }
}
@media (prefers-reduced-motion: reduce) {
  .page-breadcrumb a, .collection-anchors a, .anchor-arrow { transition: none; }
  .collection-anchors a:hover, .collection-anchors a:hover .anchor-arrow { transform: none; }
}
</style>
