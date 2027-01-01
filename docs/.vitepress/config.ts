import { defineConfig } from 'vitepress'
import { catalogReload } from './plugins/catalog-reload'

const base = process.env.VITEPRESS_BASE || '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '应用集',
  description: '发现值得装进生活的好应用。精心挑选的效率工具、设计软件与数字生活灵感。',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
    ['meta', { name: 'theme-color', content: '#8fabf5' }],
    ['meta', { name: 'color-scheme', content: 'light dark' }],
  ],
  markdown: {
    lineNumbers: true,
    headers: true,
    config(md) {
      const renderFence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, index, options, env, self) => {
        const token = tokens[index]
        if (!/^html\s+preview(?:\s|$)/.test(token.info.trim())) {
          return renderFence(tokens, index, options, env, self)
        }
        const title = /title="([^"]*)"/.exec(token.info)?.[1] || 'HTML 交互演示'
        const heightMatch = /height="?(\d+)"?/.exec(token.info)?.[1]
        const height = Math.min(1600, Math.max(120, Number(heightMatch) || 320))
        // Encode raw HTML as a Vue string prop; it never becomes parent-page markup.
        const code = md.utils.escapeHtml(JSON.stringify(token.content))
        return `<HtmlEmbed title="${md.utils.escapeHtml(title)}" :height="${height}" :code="${code}" />\n`
      }
    },
  },
  vite: {
    plugins: [catalogReload()],
    server: { host: '127.0.0.1' },
  },
})
