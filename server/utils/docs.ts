// Isi dokumentasi dibaca dari berkas yang ikut di-bundle (nitro.serverAssets), bukan dari queryCollection:
// di Cloudflare Pages tidak ada database, sehingga query saat runtime selalu gagal.
const toPath = (key: string) => '/' + key.replace(/\.md$/, '').split(':').map(part => part.replace(/^\d+\./, '')).filter(part => part !== 'index').join('/')

function parse(key: string, source: string) {
  const [, meta = '', body = source] = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) || []
  const field = (name: string) => meta.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1]?.trim().replace(/^(['"])(.*)\1$/, '$2') || ''
  const path = toPath(key)
  return { path, url: `https://nuxtgsheet.permadi.dev${path}`, title: field('title'), description: field('description'), body: body.trim() }
}

export async function listDocs() {
  const storage = useStorage('assets:docs')
  const keys = (await storage.getKeys()).filter(key => key.endsWith('.md') && !/^\w+:index\.md$/.test(key)).sort()
  return Promise.all(keys.map(async key => parse(key, String(await storage.getItem(key) ?? ''))))
}

export async function getDoc(path: string) {
  const target = '/' + path.replace(/^\/+|\/+$/g, '')
  return (await listDocs()).find(doc => doc.path === target)
}
