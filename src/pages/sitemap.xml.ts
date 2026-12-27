import type { APIRoute } from 'astro'
import { getProjects } from '../lib/projects'

/** Lists indexable pages. In-preparation case studies, the game and the 404 page are left out. */
export const GET: APIRoute = async ({ site }) => {
  const published = (await getProjects()).filter(({ data }) => data.contentStatus === 'published')
  const paths = [
    '/',
    '/about',
    '/projects',
    '/contact',
    ...published.map(({ id }) => `/projects/${id}`),
  ]
  const urls = paths.map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } })
}
