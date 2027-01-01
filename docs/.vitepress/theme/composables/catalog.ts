import { data as apps, type AppInfo } from '../data/apps.data'

export const categories = ['全部应用', ...new Set([
  '效率工具', '开发工具', '设计创作', '影音娱乐', '系统增强',
  ...apps.map(app => app.category).filter(category => Boolean(category.trim()) && category !== '全部应用'),
])]
export const platforms = ['全部平台', ...new Set([
  'Windows', 'macOS', 'Linux', 'Web',
  ...apps.flatMap(app => app.platforms).filter(platform => Boolean(platform.trim()) && platform !== '全部平台'),
])]

export function aggregateTags(apps: AppInfo[]) {
  const counts = new Map<string, number>()
  for (const app of apps) for (const tag of app.tags) counts.set(tag, (counts.get(tag) || 0) + 1)
  return Array.from(counts, ([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'))
}

export const collections = [
  { id: 'productivity', title: '让效率，先人一步', subtitle: '把重复交给工具，把时间留给重要的事。', label: '效率工作台', color: 'green', icon: 'bolt', ids: ['raycast', 'notion', 'everything', 'flow-launcher'], category: '效率工具', tag: '' },
  { id: 'creative', title: '好灵感，值得好工具', subtitle: '从脑海中的一闪而过，到屏幕上的第一稿。', label: '创作者工具箱', color: 'peach', icon: 'sparkles', ids: ['figma', 'obsidian', 'snipaste', 'sharex'], category: '全部应用', tag: '创作' },
  { id: 'opensource', title: '好用，也保持开放', subtitle: '探索社区共同打磨的开源软件。', label: '开源好物清单', color: 'lavender', icon: 'code', ids: ['vscode', 'localsend', 'sharex', 'flow-launcher'], category: '全部应用', tag: '开源' },
]
