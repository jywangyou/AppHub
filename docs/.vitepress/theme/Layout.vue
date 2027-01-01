<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useData, useRoute, useRouter, withBase } from 'vitepress'
import SiteNav from './components/SiteNav.vue'
import SiteFooter from './components/SiteFooter.vue'
import SearchDialog from './components/SearchDialog.vue'
import HomePage from './components/HomePage.vue'
import ArticlePage from './components/ArticlePage.vue'
import DocumentPage from './components/DocumentPage.vue'
import TagsPage from './components/TagsPage.vue'
import CollectionsPage from './components/CollectionsPage.vue'
import Icon from './components/Icon.vue'
import BackToTop from './components/BackToTop.vue'

const { frontmatter, page } = useData()
const route = useRoute()
const router = useRouter()
const searchOpen = ref(false)
const pageKey = ref(route.path)
let previousAfterRouteChange: typeof router.onAfterRouteChange
const isArticle = computed(() => route.path.replace(withBase('/'), '/').startsWith('/apps/'))
const catalogMode = computed(() => frontmatter.value.layout === 'favorites' ? 'favorites' : frontmatter.value.layout === 'catalog' ? 'catalog' : 'home')
function keydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchOpen.value = !searchOpen.value
  }
}
onMounted(() => {
  document.addEventListener('keydown', keydown)
  pageKey.value = window.location.pathname + window.location.search
  previousAfterRouteChange = router.onAfterRouteChange
  router.onAfterRouteChange = async (to) => {
    await previousAfterRouteChange?.(to)
    pageKey.value = window.location.pathname + window.location.search
    searchOpen.value = false
  }
})
onBeforeUnmount(() => {
  if (typeof document !== 'undefined') document.removeEventListener('keydown', keydown)
  router.onAfterRouteChange = previousAfterRouteChange
})
watch(() => route.path, () => { searchOpen.value = false })
</script>

<template>
  <div class="app-layout">
    <a href="#main-content" class="skip-link">跳转到主要内容</a>
    <SiteNav @search="searchOpen = true" />
    <main v-if="page.isNotFound" id="main-content" class="not-found page-container"><span class="not-found-code">404</span><h1>这个角落，还没有好工具。</h1><p>页面可能已经搬家，回到首页继续发现吧。</p><a :href="withBase('/')" class="button-primary">返回发现 <Icon name="arrow-right" :size="16" /></a></main>
    <HomePage v-else-if="['home', 'catalog', 'favorites'].includes(frontmatter.layout)" :key="pageKey" :mode="catalogMode" />
    <TagsPage v-else-if="frontmatter.layout === 'tags'" :key="pageKey" />
    <CollectionsPage v-else-if="frontmatter.layout === 'collections'" />
    <ArticlePage v-else-if="isArticle" :key="route.path" />
    <DocumentPage v-else :key="route.path" />
    <SiteFooter />
    <SearchDialog :open="searchOpen" @close="searchOpen = false" />
    <BackToTop />
  </div>
</template>

<style scoped>
.app-layout{display:flex;flex-direction:column;min-height:100vh}.app-layout>:deep(.site-footer){margin-top:auto}.skip-link{position:fixed;left:16px;top:8px;z-index:1000;transform:translateY(-160%);background:var(--app-green);padding:12px 20px;border-radius:7px;color:white;font-size:13px;transition:transform .2s}.skip-link:focus{transform:translateY(0)}.not-found{text-align:center;flex:1;padding:100px 20px 120px}.not-found-code{font-family:var(--app-mono);font-size:94px;font-weight:700;letter-spacing:-10px;color:var(--app-green);opacity:.7}.not-found h1{font-size:25px;font-weight:600;letter-spacing:-.5px;margin:22px 0 14px}.not-found p{font-size:13px;color:var(--app-muted);margin-bottom:30px}.not-found .button-primary{display:inline-flex}
</style>
