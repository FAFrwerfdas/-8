<script setup lang="ts">
import {
  STATUS_LABELS,
  PRIORITY_LABELS,
  ALLOWED_STATUS_TRANSITIONS,
  validateAttachmentMeta,
  type RequestStatus,
  type RequestPriority,
  type RequestItem,
  type CommentItem,
  type AttachmentItem,
  type UserItem,
} from '../../../shared/types/domain'
import { handleApiError } from '../../utils/apiError'
import { requestsApi } from '../../features/requests/api'
import { commentsApi } from '../../features/comments/api'
import { attachmentsApi } from '../../features/attachments/api'

const route = useRoute()
const { user } = useAuth()
const id = route.params.id

const { data, refresh, error } = await useFetch<{
  request: RequestItem
  comments: CommentItem[]
  attachments: AttachmentItem[]
}>(`/api/requests/${id}`)

const { data: users } = user.value?.role !== 'Client'
  ? await useFetch<UserItem[]>('/api/users')
  : { data: ref<UserItem[]>([]) }

const staffUsers = computed(() =>
  (users.value || []).filter(u => u.role !== 'Client' && u.isActive),
)

const availableStatuses = computed(() => {
  if (!data.value?.request) return []
  const current = data.value.request.status as RequestStatus
  return [current, ...ALLOWED_STATUS_TRANSITIONS[current]]
})

const actionError = ref('')
const commentText = ref('')
const isInternal = ref(false)
const isSubmittingComment = ref(false)

// Состояние для обязательной причины эскалации
const pendingEscalation = ref(false)
const escalationReasonInput = ref('')

// Состояние для вложений
const attachmentError = ref('')
const isUploadingFile = ref(false)

const formatDateUtc = (iso: string) => {
  return new Date(iso).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
}

const onStatusSelect = async (newStatus: string) => {
  if (newStatus === 'escalated') {
    pendingEscalation.value = true
    escalationReasonInput.value = ''
    return
  }
  pendingEscalation.value = false
  await updateRequest({ status: newStatus })
}

const confirmEscalation = async () => {
  if (escalationReasonInput.value.trim().length < 5) {
    actionError.value = 'Укажите причину эскалации (минимум 5 символов)'
    return
  }
  await updateRequest({
    status: 'escalated',
    escalationReason: escalationReasonInput.value.trim(),
  })
  pendingEscalation.value = false
  escalationReasonInput.value = ''
}

const updateRequest = async (payload: Record<string, unknown>) => {
  actionError.value = ''
  try {
    await requestsApi.update(String(id), {
      ...payload,
      expectedUpdatedAt: data.value?.request.updatedAt,
    })
    await refresh()
  } catch (err: unknown) {
    actionError.value = await handleApiError(err)
    await refresh()
  }
}

const sendComment = async () => {
  if (!commentText.value.trim() || isSubmittingComment.value) return
  isSubmittingComment.value = true
  actionError.value = ''
  try {
    await commentsApi.create({
      requestId: Number(id),
      content: commentText.value.trim(),
      isInternal: isInternal.value,
    })
    commentText.value = ''
    isInternal.value = false
    await refresh()
  } catch (err: unknown) {
    actionError.value = await handleApiError(err)
  } finally {
    isSubmittingComment.value = false
  }
}

const handleFileUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  attachmentError.value = ''
  const existingCount = data.value?.attachments?.length || 0
  const validationErr = validateAttachmentMeta({ size: file.size, type: file.type }, existingCount)
  if (validationErr) {
    attachmentError.value = validationErr
    input.value = ''
    return
  }

  isUploadingFile.value = true
  try {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        const res = String(reader.result || '')
        resolve(res.split(',')[1] || '')
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })

    await attachmentsApi.upload({
      requestId: Number(id),
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      contentBase64: base64,
    })
    await refresh()
  } catch (err: unknown) {
    attachmentError.value = await handleApiError(err)
  } finally {
    isUploadingFile.value = false
    input.value = ''
  }
}
</script>

<template>
  <div v-if="error" class="error-banner">
    {{ (error.data as { statusMessage?: string })?.statusMessage || 'Доступ запрещён или заявка не найдена' }}
  </div>

  <div v-else-if="data?.request" style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px">
    <div>
      <NuxtLink to="/requests" class="btn btn-ghost" style="margin-bottom: 12px">← Назад к списку</NuxtLink>

      <div class="card" style="margin-bottom: 24px">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px">
          <h1 style="font-size: 22px">#{{ data.request.id }} • {{ data.request.title }}</h1>
          <span class="badge" :class="`status-${data.request.status}`">
            {{ STATUS_LABELS[data.request.status as RequestStatus] }}
          </span>
        </div>
        <p style="color: var(--text-secondary); white-space: pre-wrap">{{ data.request.description }}</p>

        <div
          v-if="data.request.status === 'escalated' && data.request.escalationReason"
          style="margin-top: 14px; padding: 12px; border-radius: 8px; background: rgba(248, 113, 113, 0.12); border: 1px solid #f87171; font-size: 13px"
        >
          <strong>Причина эскалации:</strong> {{ data.request.escalationReason }}
        </div>
      </div>

      <!-- Блок вложений -->
      <div class="card" style="margin-bottom: 24px">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px">
          <h2 style="font-size: 16px">Вложения ({{ data.attachments?.length || 0 }}/5)</h2>
          <label class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px; cursor: pointer">
            {{ isUploadingFile ? 'Загрузка...' : '+ Прикрепить файл' }}
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf,.txt"
              style="display: none"
              :disabled="isUploadingFile"
              @change="handleFileUpload"
            >
          </label>
        </div>

        <p style="font-size: 12px; color: var(--text-secondary); margin-bottom: 10px">
          Допустимые форматы: PNG, JPEG, PDF, TXT (до 5 МБ, максимум 5 файлов на заявку).
        </p>

        <div v-if="attachmentError" class="error-banner">{{ attachmentError }}</div>

        <div v-if="data.attachments?.length" style="display: flex; flex-direction: column; gap: 8px">
          <a
            v-for="att in data.attachments"
            :key="att.id"
            :href="attachmentsApi.downloadUrl(att.id)"
            target="_blank"
            style="display: flex; justify-content: space-between; padding: 8px 12px; border: 1px solid var(--border-color); border-radius: 6px; font-size: 13px"
          >
            <span>📎 {{ att.fileName }}</span>
            <span style="color: var(--text-secondary)">{{ Math.ceil(att.sizeBytes / 1024) }} КБ</span>
          </a>
        </div>
        <div v-else style="font-size: 13px; color: var(--text-secondary)">
          Файлы пока не прикреплены
        </div>
      </div>

      <h2 style="font-size: 18px; margin-bottom: 14px">Комментарии ({{ data.comments.length }})</h2>

      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px">
        <div
          v-for="c in data.comments"
          :key="c.id"
          class="card"
          :style="c.isInternal ? 'border-color: #8b5cf6; background: rgba(139, 92, 246, 0.08)' : ''"
        >
          <div style="display: flex; justify-content: space-between; font-size: 12px; color: var(--text-secondary); margin-bottom: 6px">
            <span>Автор #{{ c.authorId }} <strong v-if="c.isInternal" style="color: #a78bfa">(Внутренняя заметка)</strong></span>
            <span>{{ formatDateUtc(c.createdAt) }}</span>
          </div>
          <p style="font-size: 14px">{{ c.content }}</p>
        </div>
      </div>

      <form class="card" @submit.prevent="sendComment">
        <div class="form-group">
          <label class="form-label">Новый комментарий</label>
          <textarea v-model="commentText" class="form-control" placeholder="Напишите ответ или уточнение..." required />
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center">
          <label v-if="user?.role !== 'Client'" style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text-secondary)">
            <input v-model="isInternal" type="checkbox">
            Внутренняя заметка (не видна клиенту)
          </label>
          <span v-else />
          <button type="submit" class="btn btn-primary" :disabled="isSubmittingComment">
            {{ isSubmittingComment ? 'Отправка...' : 'Отправить' }}
          </button>
        </div>
      </form>
    </div>

    <div>
      <div class="card">
        <h3 style="font-size: 16px; margin-bottom: 16px">Управление заявкой</h3>
        <div v-if="actionError" class="error-banner">{{ actionError }}</div>

        <div class="form-group">
          <label class="form-label">Приоритет</label>
          <div class="priority-dot" :class="`priority-${data.request.priority}`">
            {{ PRIORITY_LABELS[data.request.priority as RequestPriority] }}
          </div>
        </div>

        <div v-if="data.request.slaDueAt" class="form-group">
          <label class="form-label">Дедлайн SLA</label>
          <div style="font-size: 13px; color: var(--text-secondary)">
            {{ formatDateUtc(data.request.slaDueAt) }}
          </div>
        </div>

                <div class="form-group">
          <label class="form-label">Статус</label>
          <select
            v-if="user?.role !== 'Client'"
            :value="pendingEscalation ? 'escalated' : data.request.status"
            class="form-control"
            @change="onStatusSelect(($event.target as HTMLSelectElement).value)"
          >
            <option v-for="st in availableStatuses" :key="st" :value="st">
              {{ STATUS_LABELS[st] }}
            </option>
          </select>
          <div v-else>
            <button
              v-if="data.request.status === 'resolved'"
              class="btn btn-primary"
              style="width: 100%"
              @click="updateRequest({ status: 'closed' })"
            >
              Подтвердить решение и закрыть
            </button>
            <span v-else style="font-size: 13px; color: var(--text-secondary)">
              {{ STATUS_LABELS[data.request.status as RequestStatus] }}
            </span>
          </div>
        </div>

        <div v-if="pendingEscalation" class="form-group">
          <label class="form-label" style="color: #fca5a5">Причина эскалации (обязательно)</label>
          <textarea
            v-model="escalationReasonInput"
            class="form-control"
            placeholder="Укажите причину эскалации..."
            style="min-height: 70px; margin-bottom: 8px"
          />
          <div style="display: flex; gap: 8px">
            <button type="button" class="btn btn-primary" style="padding: 6px 12px; font-size: 12px" @click="confirmEscalation">
              Подтвердить
            </button>
            <button type="button" class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px" @click="pendingEscalation = false">
              Отмена
            </button>
          </div>
        </div>

        <div v-if="user?.role !== 'Client'" class="form-group">
          <label class="form-label">Исполнитель</label>
          <select
            :value="data.request.assigneeId ?? ''"
            class="form-control"
            @change="updateRequest({ assigneeId: ($event.target as HTMLSelectElement).value ? Number(($event.target as HTMLSelectElement).value) : null })"
          >
            <option value="">Не назначен</option>
            <option v-for="u in staffUsers" :key="u.id" :value="u.id">
              {{ u.fullName }} ({{ u.role }})
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>

