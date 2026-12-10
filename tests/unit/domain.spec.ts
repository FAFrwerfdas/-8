import { describe, it, expect } from 'vitest'
import { canTransitionStatus, validateAttachmentMeta } from '../../shared/types/domain'
import {
  createRequestSchema,
  createCommentSchema,
  updateRequestSchema,
  updateSlaPolicySchema,
} from '../../shared/utils/validation'

describe('Бизнес-правила статусов, SLA, эскалации и вложений', () => {
  it('разрешает корректные переходы статусов заявки, включая escalated', () => {
    expect(canTransitionStatus('new', 'assigned')).toBe(true)
    expect(canTransitionStatus('assigned', 'in_progress')).toBe(true)
    expect(canTransitionStatus('in_progress', 'escalated')).toBe(true)
    expect(canTransitionStatus('escalated', 'resolved')).toBe(true)
    expect(canTransitionStatus('resolved', 'closed')).toBe(true)
  })

  it('запрещает переходы из закрытого статуса и некорректные скачки', () => {
    expect(canTransitionStatus('closed', 'in_progress')).toBe(false)
    expect(canTransitionStatus('new', 'resolved')).toBe(false)
  })

  it('требует обязательную причину при переводе в статус escalated', () => {
    expect(updateRequestSchema.safeParse({ status: 'escalated' }).success).toBe(false)
    expect(updateRequestSchema.safeParse({ status: 'escalated', escalationReason: '123' }).success).toBe(false)
    expect(
      updateRequestSchema.safeParse({
        status: 'escalated',
        escalationReason: 'Критическая авария платёжного шлюза',
      }).success,
    ).toBe(true)
  })

  it('валидирует размер, количество и допустимые MIME-типы вложений', () => {
    expect(validateAttachmentMeta({ size: 1024, type: 'application/pdf' }, 0)).toBeNull()
    expect(validateAttachmentMeta({ size: 6 * 1024 * 1024, type: 'image/png' }, 0)).toContain('5 МБ')
    expect(validateAttachmentMeta({ size: 1024, type: 'application/x-msdownload' }, 0)).toContain('Недопустимый тип')
    expect(validateAttachmentMeta({ size: 1024, type: 'text/plain' }, 5)).toContain('лимит')
  })

  it('валидирует политику SLA и данные создания заявки', () => {
    expect(updateSlaPolicySchema.safeParse({ priority: 'critical', responseMinutes: 15, resolutionHours: 4 }).success).toBe(true)
    expect(updateSlaPolicySchema.safeParse({ priority: 'critical', responseMinutes: 0, resolutionHours: 4 }).success).toBe(false)

    expect(createRequestSchema.safeParse({ title: 'А', description: '123', categoryId: 1 }).success).toBe(false)
    expect(createCommentSchema.safeParse({ requestId: 1, content: '' }).success).toBe(false)
  })
})
