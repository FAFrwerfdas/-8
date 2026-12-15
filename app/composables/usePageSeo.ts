export function usePageSeo(options: {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
}) {
  const config = useRuntimeConfig()
  const siteUrl = config.public.siteUrl || 'http://localhost:3000'
  const canonicalUrl = `${siteUrl}${options.path}`

  useHead({
    htmlAttrs: { lang: 'ru' },
    title: options.title,
    meta: [
      { name: 'description', content: options.description },
      { property: 'og:title', content: options.title },
      { property: 'og:description', content: options.description },
      { property: 'og:type', content: options.type || 'website' },
      { property: 'og:url', content: canonicalUrl },
      { property: 'og:site_name', content: 'WorkFlow Helpdesk' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    link: [
      { rel: 'canonical', href: canonicalUrl },
    ],
  })
}
