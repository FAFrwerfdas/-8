export type UserRole = 'Client' | 'Operator' | 'Agent' | 'Admin'

export type RequestStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'waiting_client'
  | 'escalated'
  | 'resolved'
  | 'closed'

export type RequestPriority = 'critical' | 'high' | 'normal' | 'low'

export interface SessionUser {
  id: number
  email: string
  fullName: string
  role: UserRole
  customerId: number | null
}

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: 'Новая',
  assigned: 'Назначена',
  in_progress: 'В работе',
  waiting_client: 'Ожидает клиента',
  escalated: 'Эскалирована',
  resolved: 'Решена',
  closed: 'Закрыта',
}

export const PRIORITY_LABELS: Record<RequestPriority, string> = {
  critical: 'Критический',
  high: 'Высокий',
  normal: 'Обычный',
  low: 'Низкий',
}

export const ALLOWED_STATUS_TRANSITIONS: Record<RequestStatus, RequestStatus[]> = {
  new: ['assigned', 'in_progress', 'escalated'],
  assigned: ['in_progress', 'escalated', 'closed'],
  in_progress: ['waiting_client', 'escalated', 'resolved'],
  waiting_client: ['in_progress', 'escalated', 'resolved'],
  escalated: ['in_progress', 'resolved'],
  resolved: ['closed', 'in_progress'],
  closed: [],
}

export function canTransitionStatus(from: RequestStatus, to: RequestStatus): boolean {
  if (from === to) return true
  return ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false
}

export const ATTACHMENT_RULES = {
  maxFileSizeBytes: 5 * 1024 * 1024, // 5 МБ
  maxFilesPerRequest: 5,
  allowedMimeTypes: [
    'image/png',
    'image/jpeg',
    'application/pdf',
    'text/plain',
  ] as const,
}

export function validateAttachmentMeta(file: { size: number; type: string }, existingCount: number): string | null {
  if (existingCount >= ATTACHMENT_RULES.maxFilesPerRequest) {
    return `Превышен лимит файлов на заявку (максимум ${ATTACHMENT_RULES.maxFilesPerRequest})`
  }
  if (file.size <= 0 || file.size > ATTACHMENT_RULES.maxFileSizeBytes) {
    return 'Размер файла должен быть от 1 байта до 5 МБ'
  }
  if (!ATTACHMENT_RULES.allowedMimeTypes.includes(file.type as typeof ATTACHMENT_RULES.allowedMimeTypes[number])) {
    return 'Недопустимый тип файла. Разрешены: PNG, JPEG, PDF, TXT'
  }
  return null
}

export interface ApiErrorShape {
  statusCode?: number
  response?: { status?: number }
  data?: { statusMessage?: string }
}

export interface RequestItem {
  id: number
  title: string
  description: string
  status: RequestStatus
  priority: RequestPriority
  escalationReason?: string | null
  slaDueAt?: string | null
  customerId: number
  categoryId: number
  authorId: number
  assigneeId: number | null
  createdAt: string
  updatedAt: string
}

export interface CommentItem {
  id: number
  requestId: number
  authorId: number
  content: string
  isInternal: boolean
  createdAt: string
}

export interface AttachmentItem {
  id: number
  requestId: number
  uploaderId: number
  fileName: string
  mimeType: string
  sizeBytes: number
  createdAt: string
}

export interface SlaPolicyItem {
  id: number
  priority: RequestPriority
  responseMinutes: number
  resolutionHours: number
  updatedAt: string
}

export interface NotificationItem {
  id: number
  userId: number
  requestId: number | null
  type: 'assignment' | 'escalation' | 'sla_warning'
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export interface CustomerItem {
  id: number
  name: string
}

export interface CategoryItem {
  id: number
  name: string
}

export interface UserItem {
  id: number
  email: string
  fullName: string
  role: UserRole
  isActive: boolean
  customerId: number | null
}
