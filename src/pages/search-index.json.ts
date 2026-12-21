import type { APIRoute } from 'astro'
import { SEARCH_PAGES, type SearchEntry } from '../lib/search-index'

interface PostModule {
  frontmatter?: {
    title?: string
    description?: string
    date?: string | Date
    draft?: boolean
    keywords?: string[]
  }
}

const posts = import.meta.glob<PostModule>('./blog/*.md', { eager: true })
const rawPosts = import.meta.glob<string>('./blog/*.md', { eager: true, query: '?raw', import: 'default' })

function plainText(markdown: string): string {
  return markdown
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[#>*\-\s]+/gm, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1600)
}

export const GET: APIRoute = () => {
  const entries: SearchEntry[] = [...SEARCH_PAGES]
  for (const [path, mod] of Object.entries(posts)) {
    const frontmatter = mod.frontmatter ?? {}
    if (frontmatter.draft) continue
    const slug = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
    const rawDate = frontmatter.date
    const date =
      rawDate instanceof Date
        ? rawDate.toISOString().slice(0, 10)
        : String(rawDate ?? slug.slice(0, 10)).slice(0, 10)
    entries.push({
      title: frontmatter.title ?? slug,
      url: `/blog/${slug}`,
      description: frontmatter.description ?? '',
      keywords: ['blog', 'post', date, ...(frontmatter.keywords ?? [])],
      body: plainText(rawPosts[path] ?? ''),
    })
  }
  return new Response(JSON.stringify(entries), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}
