<script setup lang="ts">
import {
  PRIORITY_LABELS,
  type CategoryItem,
  type CustomerItem,
  type ApiErrorShape,
} from '../../../shared/types/domain'
import { requestsApi } from '../../features/requests/api'

const { user } = useAuth()
const { data: categories } = await useFetch<CategoryItem[]>('/api/categories')
const { data: customers } = await useFetch<CustomerItem[]>('/api/customers')

const title = ref('')
const description = ref('')
const priority = ref<'critical' | 'high' | 'normal' | 'low'>('normal')
const categoryId = ref<number | null>(null)
const customerId = ref<number | null>(null)
const errorMsg = ref('')
const loading = ref(false)

watchEffect(() => {
  if (categories.value?.length && !categoryId.value) {
    categoryId.value = categories.value[0]?.id ?? null
  }
  if (customers.value?.length && !customerId.value) {
    customerId.value = user.value?.customerId || customers.value[0]?.id || null
  }
})

const handleCreate = async () => {
  errorMsg.value = ''
  loading.value = true
  try {
    const created = await requestsApi.create({
      title: title.value,
      description: description.value,
      priority: priority.value,
      categoryId: categoryId.value,
      customerId: customerId.value,
    })
    await navigateTo(`/requests/${created.id}`)
  } catch (err: unknown) {
    errorMsg.value = (err as ApiErrorShape)?.data?.statusMessage || 'Не удалось создать заявку'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div style="max-width: 640px">
    <h1 style="font-size: 24px; margin-bottom: 20px">Новая заявка</h1>

    <div class="card">
      <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>

      <form @submit.prevent="handleCreate">
        <div class="form-group">
          <label for="request-title" class="form-label">Тема обращения</label>
          <input
            id="request-title"
            v-model="title"
            type="text"
            class="form-control"
            placeholder="Например: Не работает доступ к CRM"
            required
          >
        </div>

        <div v-if="user?.role !== 'Client'" class="form-group">
          <label for="request-customer" class="form-label">Организация-клиент</label>
          <select id="request-customer" v-model="customerId" class="form-control" required>
            <option v-for="c in customers" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">
          <div class="form-group">
            <label for="request-category" class="form-label">Категория</label>
            <select id="request-category" v-model="categoryId" class="form-control" required>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label for="request-priority" class="form-label">Приоритет</label>
            <select id="request-priority" v-model="priority" class="form-control">
              <option v-for="(label, key) in PRIORITY_LABELS" :key="key" :value="key">{{ label }}</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="request-description" class="form-label">Подробное описание</label>
          <textarea
            id="request-description"
            v-model="description"
            class="form-control"
            placeholder="Опишите детали проблемы..."
            required
          />
        </div>

        <div style="display: flex; gap: 12px">
          <button type="submit" class="btn btn-primary" :disabled="loading">
            {{ loading ? 'Создание...' : 'Создать заявку' }}
          </button>
          <NuxtLink to="/requests" class="btn btn-secondary">Отмена</NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>
