import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

/**
 * Tryby `imotions-a` / `imotions-b` (npm run build:imotions): cała aplikacja w jednym pliku
 * imotions/A.html lub imotions/B.html, który działa otwarty bezpośrednio z dysku (file://)
 * jako bodziec w iMotions. Skrypt i style są wklejane do HTML, bo przeglądarka
 * nie wczytuje modułów JS z dysku. Wersja interfejsu jest wpisana na stałe w plik.
 */
const inlineIntoHtml = (outputName: string): Plugin => ({
  name: 'kiosk-inline-into-html',
  apply: 'build',
  enforce: 'post',
  generateBundle(_options, bundle) {
    const htmlAsset = Object.values(bundle).find(
      (item) => item.type === 'asset' && item.fileName.endsWith('.html'),
    )
    if (!htmlAsset || htmlAsset.type !== 'asset') return

    let html = String(htmlAsset.source)

    for (const [fileName, item] of Object.entries(bundle)) {
      if (item.type === 'chunk' && fileName.endsWith('.js')) {
        // `</script` w kodzie zamknąłby znacznik — zabezpieczenie przed przerwaniem skryptu
        const code = item.code.replace(/<\/script/gi, '<\\/script')
        const tag = new RegExp(`<script[^>]*src="[^"]*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*></script>`)
        html = html.replace(tag, () => '')
        html = html.replace('</body>', () => `<script type="module">${code}</script>\n</body>`)
        delete bundle[fileName]
      } else if (item.type === 'asset' && fileName.endsWith('.css')) {
        const tag = new RegExp(`<link[^>]*href="[^"]*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`)
        html = html.replace(tag, () => `<style>${String(item.source)}</style>`)
        delete bundle[fileName]
      }
    }

    // Ikona karty jako data URI zamiast pliku z katalogu public
    const favicon = readFileSync(resolve(__dirname, 'public/favicon.svg'), 'utf-8')
    html = html.replace(/href="[^"]*favicon\.svg"/, () => `href="data:image/svg+xml,${encodeURIComponent(favicon)}"`)

    htmlAsset.source = html
    htmlAsset.fileName = outputName
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const fixedVersion = mode === 'imotions-a' ? 'A' : mode === 'imotions-b' ? 'B' : null
  const singleFile = fixedVersion !== null
  return {
    plugins: singleFile ? [react(), inlineIntoHtml(`${fixedVersion}.html`)] : [react()],
    define: {
      // null = zwykła aplikacja z panelem badacza; 'A' / 'B' = plik badawczy jednej wersji
      __KIOSK_FIXED_VERSION__: JSON.stringify(fixedVersion),
    },
    ...(singleFile && {
      base: './',
      publicDir: false,
      build: {
        outDir: 'imotions',
        // Oba pliki trafiają do tego samego folderu — nie czyścimy go między buildami A i B
        emptyOutDir: false,
        cssCodeSplit: false,
        assetsInlineLimit: Number.MAX_SAFE_INTEGER,
        modulePreload: false,
        rollupOptions: { output: { inlineDynamicImports: true } },
      },
    }),
  }
})
