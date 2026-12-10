<script setup lang="ts">
import { ARTICLES } from '../../../shared/data/articles'

definePageMeta({ layout: 'public' })

const route = useRoute()
const slug = String(route.params.slug)
const article = ARTICLES.find(a => a.slug === slug)

if (!article) {
  const event = useRequestEvent()
  if (event) {
    setResponseStatus(event, 404)
  }
  throw createError({
    statusCode: 404,
    statusMessage: `Статья «${slug}» не найдена`,
    fatal: true,
  })
}

usePageSeo({
  title: `${article.title} — База знаний WorkFlow`,
  description: article.description,
  path: `/articles/${article.slug}`,
  type: 'article',
})
</script>

<template>
  <article v-if="article" style="max-width: 760px">
    <NuxtLink to="/articles" class="btn btn-ghost" style="margin-bottom: 16px">
      ← Все статьи
    </NuxtLink>

    <div class="card" style="padding: 32px">
      <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 14px">
        <span class="badge status-new">{{ article.category }}</span>
        <span style="font-size: 13px; color: var(--text-secondary)">
          Обновлено: {{ article.updatedAt }} • Время чтения: {{ article.readTime }}
        </span>
      </div>

      <h1 style="font-size: 28px; line-height: 1.3; margin-bottom: 20px">
        {{ article.title }}
      </h1>

      <div style="display: flex; flex-direction: column; gap: 16px; color: var(--text-secondary); font-size: 16px; line-height: 1.7">
        <p v-for="(paragraph, idx) in article.content" :key="idx">
          {{ paragraph }}
        </p>
      </div>
    </div>
  </article>
</template>
