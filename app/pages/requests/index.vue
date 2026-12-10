<script setup lang="ts">
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  type RequestStatus,
  type RequestPriority,
  type RequestItem,
  type CustomerItem,
  type UserItem,
} from '../../../shared/types/domain'
import { useRequestsSearch } from '../../features/requests/useRequestsSearch'

const { user } = useAuth()

const { data: requests } = await useFetch<RequestItem[]>('/api/requests')
const { data: customers } = await useFetch<CustomerItem[]>('/api/customers')
const { data: users } = user.value?.role !== 'Client'
  ? await useFetch<UserItem[]>('/api/users')
  : { data: ref<UserItem[]>([]) }

const { searchQuery, requestsList, search } = useRequestsSearch(requests)

const customerName = (id: number) => customers.value?.find(c => c.id === id)?.name || `ID ${id}`
const assigneeName = (id: number | null) => {
  if (!id) return 'Не назначен'
  return users.value?.find(u => u.id === id)?.fullName || `Сотрудник #${id}`
}
</script>

<template>
  <div>
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px">
      <div>
        <h1 style="font-size: 24px">Заявки</h1>
        <p style="color: var(--text-secondary); font-size: 14px">
          {{ user?.role === 'Client' ? 'Обращения вашей организации' : 'Все поступающие обращения' }}
        </p>
      </div>
      <NuxtLink to="/requests/new" class="btn btn-primary">+ Создать заявку</NuxtLink>
    </div>

    <div style="margin-bottom: 16px">
      <input
        v-model="searchQuery"
        type="text"
        class="form-control"
        placeholder="Поиск по теме или описанию..."
        @input="search"
      >
    </div>

    <div class="table-wrapper">
      <table class="wf-table">
        <thead>
          <tr>
            <th>№</th>
            <th>Тема</th>
            <th>Клиент</th>
            <th>Исполнитель</th>
            <th>Статус</th>
            <th>Приоритет</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="req in requestsList"
            :key="req.id"
            @click="navigateTo(`/requests/${req.id}`)"
          >
            <td style="color: var(--text-secondary)">#{{ req.id }}</td>
            <td style="font-weight: 500">{{ req.title }}</td>
            <td>{{ customerName(req.customerId) }}</td>
            <td style="color: var(--text-secondary)">{{ assigneeName(req.assigneeId) }}</td>
            <td>
              <span class="badge" :class="`status-${req.status}`">
                {{ STATUS_LABELS[req.status as RequestStatus] }}
              </span>
            </td>
            <td>
              <span class="priority-dot" :class="`priority-${req.priority}`">
                {{ PRIORITY_LABELS[req.priority as RequestPriority] }}
              </span>
            </td>
          </tr>
          <tr v-if="!requestsList?.length">
            <td colspan="6" style="text-align: center; color: var(--text-secondary); padding: 32px">
              Заявок пока нет
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
