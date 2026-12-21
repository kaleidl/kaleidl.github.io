import type { APIRoute } from 'astro'
import { marked } from 'marked'
import { rssXml, type RssItem } from '../../lib/rss'

interface PostModule {
  frontmatter?: {
    title?: string
    description?: string
    date?: string | Date
    draft?: boolean
  }
}

const posts = import.meta.glob<PostModule>('./*.md', { eager: true })
const rawPosts = import.meta.glob<string>('./*.md', { eager: true, query: '?raw', import: 'default' })

export const GET: APIRoute = ({ site }) => {
  const base = (site?.toString() ?? 'https://www.kaleidl.org/').replace(/\/+$/, '')
  const items: RssItem[] = []
  for (const [path, mod] of Object.entries(posts)) {
    const frontmatter = mod.frontmatter ?? {}
    if (frontmatter.draft) continue
    const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
    const rawDate = frontmatter.date
    const date =
      rawDate instanceof Date
        ? rawDate.toISOString().slice(0, 10)
        : String(rawDate ?? slug.slice(0, 10)).slice(0, 10)
    const markdown = (rawPosts[path] ?? '').replace(/^---[\s\S]*?---\s*/, '')
    const html = marked.parse(markdown, { async: false }) as string
    items.push({
      title: frontmatter.title ?? slug,
      link: `${base}/blog/${slug}`,
      description: frontmatter.description ?? '',
      date,
      html,
    })
  }
  items.sort((a, b) => b.date.localeCompare(a.date))
  return new Response(rssXml(base, items), {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  })
}
