<script setup lang="ts">
import { ARTICLES, FAQ_ITEMS } from '../../shared/data/articles'

definePageMeta({ layout: 'public' })

usePageSeo({
  title: 'Help Center — Центр поддержки пользователей WorkFlow',
  description: 'Поиск по базе знаний, руководства по настройке SLA и быстрый переход к созданию обращения.',
  path: '/help',
})

const query = ref('')
const showFeedback = ref(false)

const filteredArticles = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return ARTICLES
  return ARTICLES.filter(
    a => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q),
  )
})
</script>

<template>
  <div>
    <div class="card" style="margin-bottom: 32px; padding: 28px">
      <h1 style="font-size: 28px; margin-bottom: 8px">Центр поддержки WorkFlow</h1>
      <p style="color: var(--text-secondary); margin-bottom: 18px">
        Найдите инструкцию в базе знаний или перейдите в личный кабинет для создания заявки.
      </p>
      <input
        v-model="query"
        type="search"
        class="form-control"
        placeholder="Поиск по руководствам и статьям..."
        aria-label="Поиск по базе знаний"
      >
      <div style="margin-top: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px">
        <span style="font-size: 13px; color: var(--text-secondary)">Не нашли нужный ответ?</span>
        <button type="button" class="btn btn-secondary" @click="showFeedback = true">
          Задать вопрос оператору
        </button>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px">
      <div>
        <h2 style="font-size: 20px; margin-bottom: 14px">Руководства ({{ filteredArticles.length }})</h2>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <NuxtLink
            v-for="art in filteredArticles"
            :key="art.slug"
            :to="`/articles/${art.slug}`"
            class="card"
          >
            <div style="font-size: 12px; color: var(--accent); margin-bottom: 4px">{{ art.category }} • {{ art.readTime }}</div>
            <h3 style="font-size: 17px; margin-bottom: 6px">{{ art.title }}</h3>
            <p style="font-size: 14px; color: var(--text-secondary)">{{ art.description }}</p>
          </NuxtLink>
        </div>
      </div>

      <div>
        <h2 style="font-size: 20px; margin-bottom: 14px">Быстрые ответы</h2>
        <div style="display: flex; flex-direction: column; gap: 12px">
          <div v-for="(faq, i) in FAQ_ITEMS.slice(0, 3)" :key="i" class="card">
            <h3 style="font-size: 15px; margin-bottom: 6px">{{ faq.question }}</h3>
            <p style="font-size: 13px; color: var(--text-secondary)">{{ faq.answer }}</p>
          </div>
        </div>
      </div>
    </div>

    <LazyHelpFeedbackModal v-if="showFeedback" @close="showFeedback = false" />
  </div>
</template>
