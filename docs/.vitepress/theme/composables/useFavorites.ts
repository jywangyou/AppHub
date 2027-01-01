import { ref, onMounted } from 'vue'

const ids = ref<string[]>([])
let initialized = false
const key = 'apphub-favorites-v1'

function parse(value: string | null) {
  try {
    const parsed: unknown = JSON.parse(value || '[]')
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch { return [] }
}

export function useFavorites() {
  onMounted(() => {
    if (initialized) return
    initialized = true
    try { ids.value = parse(localStorage.getItem(key)) } catch { /* Browser storage is optional. */ }
    window.addEventListener('storage', (event) => {
      if (event.key === key) ids.value = parse(event.newValue)
    })
  })
  function toggle(id: string) {
    ids.value = ids.value.includes(id) ? ids.value.filter((value) => value !== id) : [...ids.value, id]
    try { localStorage.setItem(key, JSON.stringify(ids.value)) } catch { /* Keep the in-memory selection. */ }
  }
  return { ids, has: (id: string) => ids.value.includes(id), toggle }
}
