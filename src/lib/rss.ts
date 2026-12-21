/**
 * RSS 2.0 feed for the blog — a pure builder so it can be unit-tested
 * (`tests/rss.test.mjs`) and used by the /blog/rss.xml endpoint.
 */

export interface RssItem {
  title: string
  link: string
  description: string
  date: string
  html?: string
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function cdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`
}

export function rssXml(site: string, items: RssItem[]): string {
  const base = site.replace(/\/+$/, '')
  const rows = items
    .map((item) => {
      const link = item.link.startsWith('http') ? item.link : `${base}${item.link}`
      const pubDate = new Date(item.date).toUTCString()
      const content = item.html ? `\n      <content:encoded>${cdata(item.html)}</content:encoded>` : ''
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(item.description)}</description>${content}
    </item>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Kaleidl Blog</title>
    <link>${base}/blog/</link>
    <description>News and updates from Kaleidl — the LADL (MN 112) labeling engine.</description>
    <language>en</language>
    <atom:link href="${base}/blog/rss.xml" rel="self" type="application/rss+xml" />
${rows}
  </channel>
</rss>
`
}
