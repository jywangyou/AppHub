<script setup lang="ts">
import { withBase } from 'vitepress'
import Icon from './Icon.vue'
</script>

<template>
  <footer class="site-footer">
    <div class="footer-main">
      <div class="footer-intro"><a class="footer-brand" :href="withBase('/')"><img :src="withBase('/favicon.svg')" alt="" width="26" height="26" /><strong>应用集</strong><span>APPHUB</span></a><p>少一点寻找，多一点美好。发现值得留下的好工具。</p></div>
      <nav class="footer-links" aria-label="页脚导航"><a :href="withBase('/about')">关于本站</a><a :href="withBase('/guide/publishing')">发布指南</a><a :href="withBase('/guide/html-embed')">HTML 组件<Icon name="arrow-up-right" :size="11" /></a><a :href="withBase('/templates/app-template')">文章模板<Icon name="arrow-up-right" :size="11" /></a></nav>
    </div>
    <div class="footer-bottom"><p>© 2027 应用集 · 由 <a href="https://vitepress.dev/zh/" target="_blank" rel="noopener noreferrer">VitePress</a> 驱动</p><span><span class="footer-dot"></span>用好工具，把时间留给生活。</span></div>
  </footer>
</template>

<style scoped>
.site-footer { width: calc(100% - 64px); max-width: 1320px; margin: 60px auto 0; padding: 31px 0 20px; border-top: 1px solid var(--app-line, #e2e7df); }
.footer-main { display: flex; align-items: center; justify-content: space-between; gap: 25px; padding-bottom: 27px; }
.footer-brand { display: inline-flex; align-items: center; gap: 8px; color: var(--app-text, #25372e); text-decoration: none; }
.footer-brand > img { display: block; width: 26px; height: 26px; }
.footer-brand > strong { font-size: 17px; font-weight: 700; letter-spacing: -.5px; }
.footer-brand > span { margin: 2px 0 0 3px; color: var(--app-muted, #8b978d); font-size: 8px; letter-spacing: 1.6px; }
.footer-intro > p { margin: 11px 0 0; color: var(--app-muted, #8b978d); font-size: 11px; line-height: 1.8; }
.footer-links { display: flex; flex-wrap: wrap; gap: 27px; }
.footer-links > a { display: flex; align-items: center; gap: 4px; color: var(--app-muted, #77867b); text-decoration: none; font-size: 11px; line-height: 1.6; }
.footer-links > a:hover { color: var(--app-green, #287a57); }
.footer-links > a > svg { opacity: .6; }
.footer-bottom { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-top: 18px; border-top: 1px solid var(--app-line, #e6eae2); color: var(--app-muted, #95a094); font-size: 10px; line-height: 1.7; }
.footer-bottom p { margin: 0; }
.footer-bottom p > a { color: inherit; text-decoration: none; }
.footer-bottom p > a:hover { color: var(--app-green, #287a57); }
.footer-bottom > span { display: flex; align-items: center; gap: 7px; }
.footer-dot { display: block; width: 5px; height: 5px; border-radius: 50%; background: var(--app-green, #287a57); opacity: .7; }
a:focus-visible { outline: 2px solid var(--app-green, #287a57); outline-offset: 4px; }
@media (max-width: 800px) { .site-footer { width: calc(100% - 40px); margin-top: 42px; padding-top: 25px; } .footer-main { align-items: flex-start; gap: 22px; } .footer-links { max-width: 230px; justify-content: flex-end; gap: 16px 22px; } }
@media (max-width: 540px) { .site-footer { width: calc(100% - 32px); } .footer-main { flex-direction: column; gap: 22px; padding-bottom: 22px; } .footer-links { max-width: none; justify-content: flex-start; gap: 19px; } .footer-links > a { font-size: 10px; } .footer-bottom { flex-wrap: wrap; gap: 9px; } }
</style>
