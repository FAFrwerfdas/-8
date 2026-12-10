<script setup lang="ts">
import { ARTICLES } from '../../shared/data/articles'
import { usePageSeo } from '../composables/usePageSeo'

definePageMeta({ layout: 'public' })

usePageSeo({
  title: 'WorkFlow — платформа управления заявками, SLA и клиентской поддержкой',
  description: 'Единая система обработки обращений: прозрачные статусы, контроль SLA, ролевой доступ и база знаний для клиентов.',
  path: '/',
})
</script>

<template>
  <div>
    <section class="hero">
      <div class="hero-text">
        <span class="badge status-waiting" style="margin-bottom: 14px">SSR-портал и Helpdesk</span>
        <h1 style="font-size: 38px; line-height: 1.2; margin-bottom: 16px">
          Управляйте обращениями клиентов быстро и прозрачно
        </h1>
        <p style="color: var(--text-secondary); font-size: 16px; margin-bottom: 24px">
          WorkFlow объединяет приём заявок, контроль SLA, ролевую модель доступа и публичную базу знаний в одном современном интерфейсе.
        </p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap">
          <NuxtLink to="/requests" class="btn btn-primary">Перейти в кабинет</NuxtLink>
          <NuxtLink to="/help" class="btn btn-secondary">Открыть Help Center</NuxtLink>
        </div>
      </div>

      <div class="hero-visual card">
                <svg
          width="420"
          height="240"
          viewBox="0 0 420 240"
          fill="none"
          role="img"
          aria-label="Схема обработки заявок WorkFlow"
          style="width: 100%; height: auto; display: block"
        >
          <rect width="420" height="240" rx="10" fill="#1A1B2E" />
          <rect x="20" y="24" width="160" height="14" rx="4" fill="#7C5DFA" />
          <rect x="20" y="54" width="380" height="36" rx="6" fill="#22243A" stroke="#2F3252" />
          <circle cx="38" cy="72" r="6" fill="#60A5FA" />
          <rect x="54" y="67" width="180" height="10" rx="3" fill="#F4F5F8" fill-opacity="0.8" />
          <rect x="310" y="64" width="74" height="16" rx="8" fill="#60A5FA" fill-opacity="0.2" />

          <rect x="20" y="102" width="380" height="36" rx="6" fill="#22243A" stroke="#2F3252" />
          <circle cx="38" cy="120" r="6" fill="#FBBF24" />
          <rect x="54" y="115" width="210" height="10" rx="3" fill="#F4F5F8" fill-opacity="0.8" />
          <rect x="310" y="112" width="74" height="16" rx="8" fill="#FBBF24" fill-opacity="0.2" />

          <rect x="20" y="150" width="380" height="36" rx="6" fill="#22243A" stroke="#2F3252" />
          <circle cx="38" cy="168" r="6" fill="#34D399" />
          <rect x="54" y="163" width="150" height="10" rx="3" fill="#F4F5F8" fill-opacity="0.8" />
          <rect x="310" y="160" width="74" height="16" rx="8" fill="#34D399" fill-opacity="0.2" />
        </svg>
      </div>
    </section>

    <section style="margin-top: 48px">
      <h2 style="font-size: 24px; margin-bottom: 20px">Популярные статьи базы знаний</h2>
      <div class="grid-3">
        <NuxtLink
          v-for="art in ARTICLES"
          :key="art.slug"
          :to="`/articles/${art.slug}`"
          class="card article-card"
        >
          <span class="badge status-new" style="margin-bottom: 10px">{{ art.category }}</span>
          <h3 style="font-size: 17px; margin-bottom: 8px">{{ art.title }}</h3>
          <p style="font-size: 14px; color: var(--text-secondary)">{{ art.description }}</p>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 32px;
  align-items: center;
}
.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}
.article-card {
  transition: border-color 0.15s ease;
}
.article-card:hover {
  border-color: var(--accent);
}
@media (max-width: 820px) {
  .hero, .grid-3 {
    grid-template-columns: 1fr;
  }
}
</style>
