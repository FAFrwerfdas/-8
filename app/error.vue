<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const handleClear = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="error-page">
    <div class="card" style="max-width: 480px; text-align: center">
      <div style="font-size: 48px; font-weight: 700; color: var(--accent); margin-bottom: 8px">
        {{ error?.statusCode || 404 }}
      </div>
      <h1 style="font-size: 22px; margin-bottom: 10px">
        {{ error?.statusCode === 404 ? 'Страница или статья не найдена' : 'Произошла ошибка' }}
      </h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px">
        {{ error?.statusMessage || 'Проверьте правильность адреса или вернитесь на главную страницу WorkFlow.' }}
      </p>
      <button class="btn btn-primary" @click="handleClear">
        Вернуться на главную
      </button>
    </div>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}
</style>
