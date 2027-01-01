import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import HtmlEmbed from './components/HtmlEmbed.vue'
import AppScreenshot from './components/AppScreenshot.vue'
import './style.css'

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('HtmlEmbed', HtmlEmbed)
    app.component('AppScreenshot', AppScreenshot)
  },
} satisfies Theme
