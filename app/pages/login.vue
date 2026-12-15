<script setup lang="ts">
import type { ApiErrorShape } from '../../shared/types/domain'

definePageMeta({ layout: false })

const { login } = useAuth()
const email = ref('operator@workflow.ru')
const password = ref('password123')
const errorMsg = ref('')
const loading = ref(false)

const quickAccounts = [
  { label: 'Client (Вектор)', email: 'client@vector.ru' },
  { label: 'Operator', email: 'operator@workflow.ru' },
  { label: 'Agent (Брунгильда)', email: 'agent@workflow.ru' },
  { label: 'Admin', email: 'admin@workflow.ru' },
]

const handleSubmit = async () => {
  errorMsg.value = ''
  loading.value = true
  try {
    await login(email.value, password.value)
    await navigateTo('/requests')
  } catch (err: unknown) {
    errorMsg.value = (err as ApiErrorShape)?.data?.statusMessage || 'Ошибка авторизации'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="card login-card">
      <div style="margin-bottom: 14px">
        <NuxtLink to="/" style="font-size: 13px; color: var(--text-secondary)">← На главную</NuxtLink>
      </div>

      <h1 style="font-size: 22px; margin-bottom: 6px">Вход в WorkFlow</h1>
      <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 20px">
        Система обработки заявок и обращений
      </p>

      <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="login-email" class="form-label">Email</label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            class="form-control"
            required
          >
        </div>

        <div class="form-group">
          <label for="login-password" class="form-label">Пароль</label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            class="form-control"
            required
          >
        </div>

        <button type="submit" class="btn btn-primary" style="width: 100%" :disabled="loading">
          {{ loading ? 'Вход...' : 'Войти' }}
        </button>
      </form>

      <div style="margin-top: 20px; border-top: 1px solid var(--border-color); padding-top: 14px">
        <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 8px">
          Демо-аккаунты (пароль: <code>password123</code>):
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px">
          <button
            v-for="acc in quickAccounts"
            :key="acc.email"
            type="button"
            class="btn btn-secondary"
            style="padding: 4px 10px; font-size: 12px"
            @click="email = acc.email; password = 'password123'"
          >
            {{ acc.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
