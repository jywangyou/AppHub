import { createContentLoader } from 'vitepress'
import { normalizeDownloads, validHttpUrl, type DownloadSource } from '../composables/downloads'

export interface AppInfo {
  id: string
  title: string
  description: string
  icon: string
  category: string
  tags: string[]
  platforms: string[]
  license: string
  date: string
  version: string
  official: string
  download: string
  downloads: DownloadSource[]
  cover: string
  accent: string
  url: string
  featured: boolean
  featuredOrder: number
  featuredLabel: string
}

export declare const data: AppInfo[]

export default createContentLoader('apps/*.md', {
  transform(pages): AppInfo[] {
    return pages.map(({ url, frontmatter: f }) => {
      const downloads = normalizeDownloads(f)
      return {
        id: url.split('/').pop()!.replace(/\.html$/, ''),
        title: String(f.title || '未命名应用'),
        description: String(f.description || ''),
        icon: String(f.icon || ''),
        category: String(f.category || '其他应用'),
        tags: Array.isArray(f.tags) ? f.tags.map(String) : [],
        platforms: Array.isArray(f.platforms) ? f.platforms.map(String) : [],
        license: String(f.license || '详见官网'),
        date: f.date ? new Date(f.date).toISOString().slice(0, 10) : '',
        version: String(f.version || '官方稳定版'),
        official: validHttpUrl(f.official),
        download: downloads.find(source => source.url)?.url || '',
        downloads,
        cover: String(f.cover || ''),
        accent: String(f.accent || '#287a57'),
        url,
        featured: Boolean(f.featured),
        featuredOrder: Number(f.featuredOrder ?? 99),
        featuredLabel: String(f.featuredLabel || '编辑精选'),
      }
    }).sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
  },
})
