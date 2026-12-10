<script setup lang="ts">
import { PRIORITY_LABELS, type SlaPolicyItem, type ApiErrorShape } from '../../../shared/types/domain'
import { adminApi } from '../../features/admin/api'

const { data: policies, refresh } = await useFetch<SlaPolicyItem[]>('/api/admin/sla')
const successMsg = ref('')
const errorMsg = ref('')

const savePolicy = async (item: SlaPolicyItem) => {
  successMsg.value = ''
  errorMsg.value = ''
  try {
    await adminApi.updateSlaPolicy({
      priority: item.priority,
      responseMinutes: Number(item.responseMinutes),
      resolutionHours: Number(item.resolutionHours),
    })
    successMsg.value = `Политика SLA для приоритета «${PRIORITY_LABELS[item.priority]}» сохранена`
    await refresh()
  } catch (err: unknown) {
    errorMsg.value = (err as ApiErrorShape)?.data?.statusMessage || 'Ошибка сохранения SLA'
  }
}
</script>

<template>
  <div>
    <h1 style="font-size: 24px; margin-bottom: 6px">Настройка SLA по приоритетам</h1>
    <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px">
      Управление нормативным временем реакции и решения обращений для каждого уровня приоритета
    </p>

    <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>
    <div
      v-if="successMsg"
      style="padding: 12px 16px; border-radius: 8px; background: rgba(52, 211, 153, 0.14); border: 1px solid #34d399; color: #6ee7b7; margin-bottom: 16px; font-size: 14px"
    >
      {{ successMsg }}
    </div>

    <div class="table-wrapper">
      <table class="wf-table">
        <thead>
          <tr>
            <th>Приоритет</th>
            <th>Время реакции (мин)</th>
            <th>Время решения (часы)</th>
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in policies" :key="item.id" style="cursor: default">
            <td>
              <span class="priority-dot" :class="`priority-${item.priority}`">
                {{ PRIORITY_LABELS[item.priority] }}
              </span>
            </td>
            <td>
              <input
                v-model.number="item.responseMinutes"
                type="number"
                min="5"
                max="1440"
                class="form-control"
                style="width: 130px"
              >
            </td>
            <td>
              <input
                v-model.number="item.resolutionHours"
                type="number"
                min="1"
                max="720"
                class="form-control"
                style="width: 130px"
              >
            </td>
            <td>
              <button
                type="button"
                class="btn btn-primary"
                style="padding: 6px 14px; font-size: 13px"
                @click="savePolicy(item)"
              >
                Сохранить
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
