import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'

interface ThemeTransitionRun {
  target: boolean
  applied: boolean
  root: HTMLElement
  transition?: ViewTransition
  animation?: Animation
  timeout?: number
  restoreStyles: () => void
  removeListeners: () => void
}

/** Animate the existing VitePress appearance ref without replacing its persistence. */
export function useThemeTransition(isDark: Ref<boolean>) {
  const transitioning = ref(false)
  let currentRun: ThemeTransitionRun | undefined
  let disposed = false

  function finish(run: ThemeTransitionRun) {
    if (currentRun !== run) return
    // Invalidate deferred callbacks before releasing the lock or starting a new run.
    currentRun = undefined
    if (!run.applied) {
      isDark.value = run.target
      run.applied = true
    }
    try {
      run.transition?.skipTransition()
      run.animation?.cancel()
    } finally {
      if (run.timeout !== undefined) window.clearTimeout(run.timeout)
      run.removeListeners()
      run.restoreStyles()
      run.root.classList.remove('app-theme-transition')
      transitioning.value = false
    }
  }

  async function toggleTheme(event: MouseEvent) {
    if (disposed || transitioning.value) return
    const target = !isDark.value
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      isDark.value = target
      return
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    if (typeof document.startViewTransition !== 'function' || typeof root.animate !== 'function' || reducedMotion.matches || document.hidden) {
      isDark.value = target
      return
    }

    const button = event.currentTarget as HTMLElement | null
    const rect = button?.getBoundingClientRect()
    // Keyboard and assistive activation use the button center instead of (0, 0).
    const useButtonCenter = event.detail === 0 || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)
    const x = Math.max(0, Math.min(window.innerWidth, useButtonCenter ? rect ? rect.left + rect.width / 2 : window.innerWidth / 2 : event.clientX))
    const y = Math.max(0, Math.min(window.innerHeight, useButtonCenter ? rect ? rect.top + rect.height / 2 : window.innerHeight / 2 : event.clientY))
    const radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))) + 2
    const properties = ['--app-theme-x', '--app-theme-y']
    const previousStyles = properties.map(name => ({ name, value: root.style.getPropertyValue(name), priority: root.style.getPropertyPriority(name) }))
    const run: ThemeTransitionRun = {
      target, applied: false, root,
      restoreStyles: () => {
        for (const { name, value, priority } of previousStyles) {
          if (value) root.style.setProperty(name, value, priority)
          else root.style.removeProperty(name)
        }
      },
      removeListeners: () => {},
    }
    currentRun = run
    transitioning.value = true
    root.style.setProperty('--app-theme-x', x + 'px')
    root.style.setProperty('--app-theme-y', y + 'px')
    root.classList.add('app-theme-transition')

    const stopOnHidden = () => { if (document.hidden) finish(run) }
    const stopOnReducedMotion = (event: MediaQueryListEvent) => { if (event.matches) finish(run) }
    const stopOnResize = () => finish(run)
    document.addEventListener('visibilitychange', stopOnHidden)
    reducedMotion.addEventListener('change', stopOnReducedMotion)
    window.addEventListener('resize', stopOnResize, { passive: true })
    run.removeListeners = () => {
      document.removeEventListener('visibilitychange', stopOnHidden)
      reducedMotion.removeEventListener('change', stopOnReducedMotion)
      window.removeEventListener('resize', stopOnResize)
    }
    // A skipped or stalled browser transition must never leave the button locked.
    run.timeout = window.setTimeout(() => finish(run), 2000)

    try {
      const transition = document.startViewTransition(async () => {
        if (currentRun !== run) return
        isDark.value = target
        run.applied = true
        await nextTick()
      })
      run.transition = transition
      // Attach handlers immediately: ready may reject when a tab is hidden or another
      // transition supersedes this one, even though the theme update still succeeds.
      void transition.updateCallbackDone.catch(() => {})
      const finished = transition.finished.catch(() => {})
      await transition.ready
      if (currentRun !== run || disposed) return

      const animation = root.animate({
        clipPath: [
          'circle(0px at ' + x + 'px ' + y + 'px)',
          'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)',
        ],
      }, {
        duration: 540,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)',
        fill: 'both',
      })
      run.animation = animation
      await animation.finished
      await finished
    } catch {
      // Preserve the requested theme when the animation API is unavailable or aborted.
    } finally {
      finish(run)
    }
  }

  onBeforeUnmount(() => {
    disposed = true
    if (currentRun) finish(currentRun)
  })

  return { transitioning, toggleTheme }
}
