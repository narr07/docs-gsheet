import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { defineNuxtModule } from 'nuxt/kit'

const SITE_URL = 'https://nuxtgsheet.permadi.dev'

/** Menulis sitemap.xml dan robots.txt dari halaman yang benar-benar jadi saat prerender. */
export default defineNuxtModule({
  meta: { name: 'peta-situs' },
  setup(_options, nuxt) {
    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('prerender:done', async ({ prerenderedRoutes }) => {
        const publicDir = nitro.options.output.publicDir
        const urls: string[] = []
        for (const { route, fileName, error } of prerenderedRoutes) {
          if (error || !fileName?.endsWith('/index.html')) continue
          const html = await readFile(join(publicDir, fileName), 'utf8')
          // Halaman pengalihan bukan tujuan pencarian
          if (html.includes('http-equiv="refresh"')) continue
          // Cloudflare Pages menyajikan halaman di alamat bergaris miring dan mengalihkan yang tanpa
          urls.push(`${SITE_URL}${route.replace(/\/$/, '')}/`)
        }
        if (!urls.length) return

        const items = [...new Set(urls)].sort().map(url => `  <url><loc>${encodeURI(url)}</loc></url>`).join('\n')
        await writeFile(join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`)
        await writeFile(join(publicDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)
      })
    })
  }
})
