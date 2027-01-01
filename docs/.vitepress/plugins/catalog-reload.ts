import { dirname, resolve } from 'node:path'
import { normalizePath } from 'vite'
import type { Plugin } from 'vitepress'

// VitePress 1.x registers data-loader globs through a Vite 5 private API.
// In Vite 6, explicitly invalidate the catalog whenever its Markdown changes.
export function catalogReload(): Plugin {
  return {
    name: 'apphub:catalog-reload',
    apply: 'serve',
    configureServer(server) {
      const appsDirectory = resolve(server.config.root, 'apps')
      const dataFile = normalizePath(resolve(server.config.root, '.vitepress/theme/data/apps.data.ts'))

      const refreshCatalog = (file: string) => {
        if (!file.endsWith('.md') || dirname(resolve(file)) !== appsDirectory) return
        const modules = server.moduleGraph.getModulesByFile(dataFile)
        if (!modules?.size) return
        for (const module of modules) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload', path: '*' })
      }

      server.watcher.on('add', refreshCatalog)
      server.watcher.on('change', refreshCatalog)
      server.watcher.on('unlink', refreshCatalog)
      server.httpServer?.once('close', () => {
        server.watcher.off('add', refreshCatalog)
        server.watcher.off('change', refreshCatalog)
        server.watcher.off('unlink', refreshCatalog)
      })
    },
  }
}
