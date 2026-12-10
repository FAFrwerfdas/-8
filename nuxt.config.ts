export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      siteUrl: 'http://localhost:3000',
    },
      app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'WorkFlow — платформа управления заявками',
    },
  },

  },
  routeRules: {
    '/': { headers: { 'cache-control': 'public, max-age=60' } },
    '/faq': { prerender: true },
    '/help': { headers: { 'cache-control': 'public, max-age=60' } },
    '/articles/**': { headers: { 'cache-control': 'public, max-age=60' } },
    '/login': { ssr: false },
    '/requests/**': { ssr: false },
    '/admin/**': { ssr: false },
  },
})
