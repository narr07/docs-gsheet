export default eventHandler(async (event) => {
  const slug = getRouterParams(event)['slug.md']
  const page = slug?.endsWith('.md') ? await getDoc(slug.slice(0, -3)) : undefined
  if (!page) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
  }

  setHeader(event, 'Content-Type', 'text/markdown; charset=utf-8')
  return `# ${page.title}\n\n> ${page.description}\n\n${page.body}\n`
})
