/** Shared vivid accents. A label keeps its color across pages and rebuilds. */
export const COLORS = [
  '#F24E1E', '#A259FF', '#1ABCFE', '#0ACF83', '#FF7262', '#FFC700',
  '#9747FF', '#E8467C', '#14AE5C', '#0D99FF', '#FF8A00', '#00B5CE',
] as const

export function colorForKey(key: string): typeof COLORS[number] {
  let hash = 2166136261
  for (const character of (key.trim().normalize('NFC').toLowerCase() || 'tag')) {
    hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619)
  }
  return COLORS[(hash >>> 0) % COLORS.length]
}

function mix(color: string, background: string, weight: number): string {
  const channels = [1, 3, 5].map(index => {
    const foreground = parseInt(color.slice(index, index + 2), 16)
    const behind = parseInt(background.slice(index, index + 2), 16)
    return Math.round(foreground * weight + behind * (1 - weight)).toString(16).padStart(2, '0')
  })
  return '#' + channels.join('')
}

const styles = new Map<string, Record<string, string>>(COLORS.map(color => [color, {
  '--tag-color': color,
  // Use darker ink for small light-theme text, including yellow and cyan labels.
  '--tag-ink': mix(color, '#241a33', 0.43),
  '--tag-soft': mix(color, '#ffffff', 0.10),
  '--tag-border': mix(color, '#ffffff', 0.38),
  '--tag-hover': mix(color, '#ffffff', 0.20),
  '--tag-glow': color + '24',
  '--tag-dark-ink': mix(color, '#ffffff', 0.55),
  '--tag-dark-soft': mix(color, '#211a2b', 0.12),
  '--tag-dark-border': mix(color, '#211a2b', 0.48),
  '--tag-dark-hover': mix(color, '#211a2b', 0.25),
}]))

/** Bind to :style, then choose light/dark variables in the component's CSS. */
export function tagStyle(key: string): Record<string, string> {
  return styles.get(colorForKey(key))!
}
