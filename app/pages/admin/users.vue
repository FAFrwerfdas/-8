<script setup lang="ts">
import type { UserItem, ApiErrorShape } from '../../../shared/types/domain'
import { usersApi } from '../../features/users/api'

const { data: users, refresh } = await useFetch<UserItem[]>('/api/users')
const errorMsg = ref('')

const updateUser = async (id: number, payload: { role?: string; isActive?: boolean }) => {
  errorMsg.value = ''
  try {
    await usersApi.update(id, payload)
    await refresh()
  } catch (err: unknown) {
    errorMsg.value = (err as ApiErrorShape)?.data?.statusMessage || 'Ошибка обновления пользователя'
  }
}
</script>

<template>
  <div>
    <h1 style="font-size: 24px; margin-bottom: 6px">Пользователи и роли</h1>
    <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px">
      Управление правами доступа и активностью учётных записей
    </p>

    <div v-if="errorMsg" class="error-banner">{{ errorMsg }}</div>

    <div class="table-wrapper">
      <table class="wf-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>ФИО</th>
            <th>Email</th>
            <th>Роль</th>
            <th>Статус</th>
            <th>Действие</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id" style="cursor: default">
            <td>#{{ u.id }}</td>
            <td style="font-weight: 500">{{ u.fullName }}</td>
            <td style="color: var(--text-secondary)">{{ u.email }}</td>
            <td>
              <select
                :value="u.role"
                class="form-control"
                style="width: auto; padding: 6px 10px"
                @change="updateUser(u.id, { role: ($event.target as HTMLSelectElement).value })"
              >
                <option value="Client">Client</option>
                <option value="Operator">Operator</option>
                <option value="Agent">Agent</option>
                <option value="Admin">Admin</option>
              </select>
            </td>
            <td>
              <span class="badge" :class="u.isActive ? 'status-resolved' : 'status-escalated'">
                {{ u.isActive ? 'Активен' : 'Деактивирован' }}
              </span>
            </td>
            <td>
              <button
                class="btn btn-secondary"
                style="padding: 6px 12px; font-size: 12px"
                @click="updateUser(u.id, { isActive: !u.isActive })"
              >
                {{ u.isActive ? 'Деактивировать' : 'Активировать' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
