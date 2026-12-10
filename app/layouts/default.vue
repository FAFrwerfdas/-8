<script setup lang="ts">
import type { NotificationItem } from '../../shared/types/domain'
import { notificationsApi } from '../features/notifications/api'

const { user, logout } = useAuth()

const notifications = ref<NotificationItem[]>([])
const showNotifications = ref(false)

const unreadCount = computed(() => notifications.value.filter(n => !n.isRead).length)

const loadNotifications = async () => {
  if (!user.value) return
  try {
    notifications.value = await notificationsApi.list()
  } catch {
    // Игнорируем фоновую ошибку загрузки уведомлений
  }
}

const markAllAsRead = async () => {
  await notificationsApi.markAllRead()
  notifications.value = notifications.value.map(n => ({ ...n, isRead: true }))
}

onMounted(() => {
  loadNotifications()
})
</script>

<template>
  <div class="layout">
    <aside class="sidebar">
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 8px 24px">
        <NuxtLink to="/" class="brand" style="padding: 0">
          <span class="brand-dot" />
          <span>WorkFlow</span>
        </NuxtLink>

        <button
          v-if="user"
          type="button"
          class="btn btn-secondary"
          style="padding: 4px 10px; font-size: 12px"
          title="Уведомления"
          @click="showNotifications = !showNotifications; loadNotifications()"
        >
          🔔 {{ unreadCount }}
        </button>
      </div>

      <div v-if="showNotifications && user" class="notif-panel card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px">
          <strong style="font-size: 13px">Уведомления</strong>
          <button
            v-if="unreadCount > 0"
            type="button"
            class="btn btn-ghost"
            style="padding: 2px 6px; font-size: 11px"
            @click="markAllAsRead"
          >
            Прочитать все
          </button>
        </div>
        <div v-if="!notifications.length" style="font-size: 12px; color: var(--text-secondary)">
          Новых уведомлений нет
        </div>
        <div v-else style="display: flex; flex-direction: column; gap: 8px; max-height: 220px; overflow-y: auto">
          <div
            v-for="n in notifications"
            :key="n.id"
            style="padding: 8px; border-radius: 6px; font-size: 12px; border: 1px solid var(--border-color)"
            :style="!n.isRead ? 'background: rgba(124, 93, 250, 0.12)' : ''"
          >
            <div style="font-weight: 600">{{ n.title }}</div>
            <div style="color: var(--text-secondary); margin-top: 2px">{{ n.message }}</div>
          </div>
        </div>
      </div>

      <nav class="nav">
        <NuxtLink to="/requests" class="nav-link" active-class="active">Заявки</NuxtLink>
        <NuxtLink to="/requests/new" class="nav-link" active-class="active">+ Новая заявка</NuxtLink>

        <NuxtLink
          v-if="user?.role === 'Admin' || user?.role === 'Operator'"
          to="/admin/analytics"
          class="nav-link"
          active-class="active"
        >
          Аналитика и SLA
        </NuxtLink>

        <NuxtLink
          v-if="user?.role === 'Admin'"
          to="/admin/sla"
          class="nav-link"
          active-class="active"
        >
          Настройка SLA (Admin)
        </NuxtLink>

        <NuxtLink
          v-if="user?.role === 'Admin'"
          to="/admin/users"
          class="nav-link"
          active-class="active"
        >
          Пользователи (Admin)
        </NuxtLink>

        <NuxtLink to="/help" class="nav-link" style="margin-top: 16px; border-top: 1px solid var(--border-color); padding-top: 14px">
          База знаний и FAQ
        </NuxtLink>
      </nav>

      <div v-if="user" class="user-box">
        <div class="user-name">{{ user.fullName }}</div>
        <div class="user-role">{{ user.role }} • {{ user.email }}</div>
        <button class="btn btn-secondary" style="width: 100%; margin-top: 10px" @click="logout">
          Выйти
        </button>
      </div>
    </aside>

    <main class="content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.sidebar {
  width: 260px;
  background-color: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
}
.notif-panel {
  padding: 12px;
  margin-bottom: 16px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 20px;
  font-weight: 700;
}
.brand-dot {
  width: 12px;
  height: 12px;
  border-radius: 4px;
  background: var(--accent);
}
.nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}
.nav-link {
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: 14px;
}
.nav-link:hover,
.nav-link.active {
  background-color: var(--bg-surface);
  color: var(--text-primary);
}
.user-box {
  border-top: 1px solid var(--border-color);
  padding-top: 16px;
}
.user-name {
  font-size: 14px;
  font-weight: 600;
}
.user-role {
  font-size: 12px;
  color: var(--text-secondary);
}
.content {
  flex: 1;
  padding: 32px;
  max-width: 1200px;
}
</style>
