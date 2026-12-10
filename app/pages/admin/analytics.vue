<script setup lang="ts">
import { STATUS_LABELS, type RequestStatus } from '../../../shared/types/domain'
import type { AnalyticsSummary } from '../../features/admin/api'

const { data: summary, pending, error } = await useFetch<AnalyticsSummary>('/api/admin/analytics')
</script>

<template>
  <div>
    <h1 style="font-size: 24px; margin-bottom: 6px">Аналитика службы поддержки</h1>
    <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 24px">
      Сводка по статусам заявок, соблюдению сроков SLA и загрузке инженеров
    </p>

    <div v-if="error" class="error-banner">
      {{ (error.data as { statusMessage?: string })?.statusMessage || 'Не удалось загрузить аналитику' }}
    </div>

    <div v-else-if="pending" style="color: var(--text-secondary)">
      Загрузка аналитики...
    </div>

    <template v-else-if="summary">
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px">
        <div class="card">
          <div style="font-size: 12px; color: var(--text-secondary)">Всего заявок</div>
          <div style="font-size: 28px; font-weight: 700; margin-top: 4px">{{ summary.totalRequests }}</div>
        </div>
        <div class="card">
          <div style="font-size: 12px; color: #34d399">В рамках SLA</div>
          <div style="font-size: 28px; font-weight: 700; margin-top: 4px; color: #34d399">{{ summary.sla.withinSla }}</div>
        </div>
        <div class="card">
          <div style="font-size: 12px; color: #fbbf24">Приближается SLA (&lt; 2 ч)</div>
          <div style="font-size: 28px; font-weight: 700; margin-top: 4px; color: #fbbf24">{{ summary.sla.approachingSla }}</div>
        </div>
        <div class="card">
          <div style="font-size: 12px; color: #f87171">Просрочено SLA</div>
          <div style="font-size: 28px; font-weight: 700; margin-top: 4px; color: #f87171">{{ summary.sla.overdueSla }}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1.4fr; gap: 24px">
        <div class="card">
          <h2 style="font-size: 17px; margin-bottom: 14px">Заявки по статусам</h2>
          <div style="display: flex; flex-direction: column; gap: 10px">
            <div
              v-for="(count, st) in summary.byStatus"
              :key="st"
              style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-color)"
            >
              <span class="badge" :class="`status-${st}`">{{ STATUS_LABELS[st as RequestStatus] }}</span>
              <strong>{{ count }}</strong>
            </div>
          </div>
        </div>

        <div class="card">
          <h2 style="font-size: 17px; margin-bottom: 14px">Загрузка активных исполнителей</h2>
          <div class="table-wrapper">
            <table class="wf-table">
              <thead>
                <tr>
                  <th>Сотрудник</th>
                  <th>Роль</th>
                  <th>В работе</th>
                  <th>Эскалировано</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="w in summary.workload" :key="w.userId" style="cursor: default">
                  <td style="font-weight: 500">{{ w.fullName }}</td>
                  <td style="color: var(--text-secondary)">{{ w.role }}</td>
                  <td><strong>{{ w.activeCount }}</strong></td>
                  <td :style="w.escalatedCount > 0 ? 'color: #f87171; font-weight: 600' : 'color: var(--text-secondary)'">
                    {{ w.escalatedCount }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
