<script setup lang="ts">
import { FAQ_ITEMS } from '../../shared/data/articles'

definePageMeta({ layout: 'public' })

usePageSeo({
  title: 'FAQ — Частые вопросы о работе в WorkFlow',
  description: 'Ответы на популярные вопросы по созданию заявок, ролям пользователей, SLA и статусам обращений.',
  path: '/faq',
})
</script>

<template>
  <div style="max-width: 780px">
    <h1 style="font-size: 30px; margin-bottom: 10px">Частые вопросы (FAQ)</h1>
    <p style="color: var(--text-secondary); margin-bottom: 28px">
      Подробные ответы о работе клиентского портала и службы поддержки WorkFlow.
    </p>

    <div style="display: flex; flex-direction: column; gap: 16px">
      <div v-for="(item, idx) in FAQ_ITEMS" :key="idx" class="card">
        <h2 style="font-size: 17px; margin-bottom: 8px">{{ item.question }}</h2>
        <p style="color: var(--text-secondary); font-size: 14px">{{ item.answer }}</p>
      </div>
    </div>
  </div>
</template>
