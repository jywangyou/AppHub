export interface DownloadSource {
  channel: string
  name: string
  url: string
  code: string
  icon: string
}

type Frontmatter = Record<string, unknown>
const quarkAliases = new Set(['quark', 'kuake', '夸克', '夸克网盘'])
const officialAliases = new Set(['official', '官网', '官方网站', '官方下载', '官网下载'])

function text(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}

/** Only publish real HTTP(S) destinations; empty and documentation URLs stay pending. */
export function validHttpUrl(value: unknown): string {
  const valueText = text(value)
  if (!valueText) return ''
  try {
    const url = new URL(valueText)
    if (!['https:', 'http:'].includes(url.protocol)) return ''
    if (/(^|\.)example\.(com|org|net)$/.test(url.hostname)) return ''
    return valueText
  } catch {
    return ''
  }
}

function hostname(value: string): string {
  try { return new URL(value).hostname.toLowerCase().replace(/^www\./, '') } catch { return '' }
}

function sourceFrom(item: Frontmatter, official: string): DownloadSource {
  const url = validHttpUrl(item.url)
  const requestedChannel = text(item.channel).toLowerCase()
  const requestedName = text(item.name)
  const quark = quarkAliases.has(requestedChannel) || quarkAliases.has(requestedName.toLowerCase())
    || /(^|\.)pan\.quark\.cn$/.test(hostname(url))
  const isOfficial = !quark && (officialAliases.has(requestedChannel)
    || (!requestedChannel && !requestedName && Boolean(url && official) && hostname(url) === hostname(official)))
  const channel = quark ? 'quark' : isOfficial ? 'official' : requestedChannel || 'other'
  return {
    channel,
    name: requestedName || (quark ? '夸克网盘' : isOfficial ? '官网下载' : text(item.channel) || '下载入口'),
    url,
    code: text(item.code),
    icon: quark ? '/images/icons/kuake.png' : text(item.icon),
  }
}

/** An explicit list takes priority; older download/official fields keep working. */
export function normalizeDownloads(frontmatter: Frontmatter): DownloadSource[] {
  const official = validHttpUrl(frontmatter.official)
  if (Array.isArray(frontmatter.downloads)) {
    return frontmatter.downloads.flatMap(item => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return []
      return [sourceFrom(item as Frontmatter, official)]
    })
  }
  const url = validHttpUrl(frontmatter.download) || official
  return url ? [sourceFrom({ url }, official)] : []
}
