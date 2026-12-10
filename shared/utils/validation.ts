import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Некорректный формат email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
})

export const createRequestSchema = z.object({
  title: z.string().min(4, 'Заголовок должен содержать минимум 4 символа').max(160),
  description: z.string().min(10, 'Опишите проблему подробнее (минимум 10 символов)'),
  priority: z.enum(['critical', 'high', 'normal', 'low']).default('normal'),
  categoryId: z.number().int().positive(),
  customerId: z.number().int().positive().optional(),
})

export const updateRequestSchema = z
  .object({
    title: z.string().min(4).max(160).optional(),
    description: z.string().min(10).optional(),
    status: z
      .enum(['new', 'assigned', 'in_progress', 'waiting_client', 'escalated', 'resolved', 'closed'])
      .optional(),
    priority: z.enum(['critical', 'high', 'normal', 'low']).optional(),
    assigneeId: z.number().int().positive().nullable().optional(),
    escalationReason: z.string().trim().max(500).optional(),
    expectedUpdatedAt: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.status === 'escalated') {
        return Boolean(data.escalationReason && data.escalationReason.trim().length >= 5)
      }
      return true
    },
    {
      message: 'При переводе в статус «Эскалирована» укажите причину (минимум 5 символов)',
      path: ['escalationReason'],
    },
  )

export const createCommentSchema = z.object({
  requestId: z.number().int().positive(),
  content: z.string().min(1, 'Комментарий не может быть пустым').max(2000),
  isInternal: z.boolean().default(false),
})

export const updateSlaPolicySchema = z.object({
  priority: z.enum(['critical', 'high', 'normal', 'low']),
  responseMinutes: z.number().int().min(5).max(1440),
  resolutionHours: z.number().int().min(1).max(720),
})

export const updateUserAdminSchema = z.object({
  role: z.enum(['Client', 'Operator', 'Agent', 'Admin']).optional(),
  isActive: z.boolean().optional(),
})
