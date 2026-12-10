import bcrypt from 'bcryptjs'
import { db } from '../utils/db'
import {
  attachments,
  categories,
  comments,
  customers,
  notifications,
  requests,
  slaPolicies,
  users,
} from './schema'

async function seed() {
  console.log('Очистка старых данных...')
  await db.delete(notifications)
  await db.delete(attachments)
  await db.delete(comments)
  await db.delete(requests)
  await db.delete(slaPolicies)
  await db.delete(users)
  await db.delete(categories)
  await db.delete(customers)

  console.log('Создание политик SLA...')
  await db.insert(slaPolicies).values([
    { priority: 'critical', responseMinutes: 15, resolutionHours: 4 },
    { priority: 'high', responseMinutes: 30, resolutionHours: 8 },
    { priority: 'normal', responseMinutes: 120, resolutionHours: 24 },
    { priority: 'low', responseMinutes: 240, resolutionHours: 72 },
  ])

  console.log('Создание клиентов...')
  const [customer1, customer2] = await db
    .insert(customers)
    .values([
      { name: 'АО «Вектор»', contactEmail: 'it@vector.ru' },
      { name: 'ООО «СеверЛогистик»', contactEmail: 'support@severlog.ru' },
    ])
    .returning()

  if (!customer1 || !customer2) {
    throw new Error('Не удалось создать клиентов')
  }

  console.log('Создание категорий...')
  const [catAccess, catBilling, catBug] = await db
    .insert(categories)
    .values([
      { name: 'Доступы и права' },
      { name: 'Биллинг и оплата' },
      { name: 'Технический сбой' },
    ])
    .returning()

  if (!catAccess || !catBilling || !catBug) {
    throw new Error('Не удалось создать категории')
  }

  console.log('Создание пользователей...')
  const passwordHash = await bcrypt.hash('password123', 10)

  const [_admin, operator, agent1, _agentInactive, client1, client2] = await db
    .insert(users)
    .values([
      {
        email: 'admin@workflow.ru',
        passwordHash,
        fullName: 'Алексей Смирнов (Admin)',
        role: 'Admin',
        isActive: true,
        customerId: null,
      },
      {
        email: 'operator@workflow.ru',
        passwordHash,
        fullName: 'Елена Соколова (Operator)',
        role: 'Operator',
        isActive: true,
        customerId: null,
      },
      {
        email: 'agent@workflow.ru',
        passwordHash,
        fullName: 'Брунгильда Бургас (Agent)',
        role: 'Agent',
        isActive: true,
        customerId: null,
      },
      {
        email: 'inactive@workflow.ru',
        passwordHash,
        fullName: 'Иван Петров (Уволен)',
        role: 'Agent',
        isActive: false,
        customerId: null,
      },
      {
        email: 'client@vector.ru',
        passwordHash,
        fullName: 'Дмитрий Волков (Вектор)',
        role: 'Client',
        isActive: true,
        customerId: customer1.id,
      },
      {
        email: 'client@severlog.ru',
        passwordHash,
        fullName: 'Марина Орлова (СеверЛогистик)',
        role: 'Client',
        isActive: true,
        customerId: customer2.id,
      },
    ])
    .returning()

  if (!operator || !agent1 || !client1 || !client2) {
    throw new Error('Не удалось создать пользователей')
  }

  console.log('Создание тестовых заявок с SLA...')
  const now = Date.now()
  const hoursFromNow = (h: number) => new Date(now + h * 60 * 60 * 1000)

  const [req1, req2, req3] = await db
    .insert(requests)
    .values([
      {
        title: 'Не открывается модуль отчётов после обновления',
        description: 'При попытке выгрузить акт сверки за месяц система выдаёт ошибку 500.',
        status: 'in_progress',
        priority: 'high',
        slaDueAt: hoursFromNow(6),
        customerId: customer1.id,
        categoryId: catBug.id,
        authorId: client1.id,
        assigneeId: agent1.id,
      },
      {
        title: 'Выдать доступ новому бухгалтеру',
        description: 'Просим создать учётную запись для сотрудника отдела расчётов.',
        status: 'new',
        priority: 'normal',
        slaDueAt: hoursFromNow(22),
        customerId: customer1.id,
        categoryId: catAccess.id,
        authorId: client1.id,
        assigneeId: null,
      },
      {
        title: 'Критическая задержка проведения платежей',
        description: 'Платежи от контрагентов не отображаются в личном кабинете более 2 часов.',
        status: 'escalated',
        priority: 'critical',
        escalationReason: 'Требуется подключение старшего инженера биллинга из-за сбоя шлюза',
        slaDueAt: hoursFromNow(1),
        customerId: customer2.id,
        categoryId: catBilling.id,
        authorId: client2.id,
        assigneeId: agent1.id,
      },
    ])
    .returning()

  if (!req1 || !req2 || !req3) {
    throw new Error('Не удалось создать заявки')
  }

  console.log('Создание комментариев и уведомлений...')
  await db.insert(comments).values([
    {
      requestId: req1.id,
      authorId: client1.id,
      content: 'Проблема воспроизводится у всех сотрудников бухгалтерии.',
      isInternal: false,
    },
    {
      requestId: req1.id,
      authorId: agent1.id,
      content: 'Проверил логи сервера — проблема в таймауте генерации PDF, готовим патч.',
      isInternal: true,
    },
  ])

  await db.insert(notifications).values([
    {
      userId: agent1.id,
      requestId: req1.id,
      type: 'assignment',
      title: `Назначена заявка #${req1.id}`,
      message: `Вам назначено обращение «${req1.title}»`,
      isRead: false,
    },
    {
      userId: agent1.id,
      requestId: req3.id,
      type: 'escalation',
      title: `Эскалация заявки #${req3.id}`,
      message: 'Причина: Требуется подключение старшего инженера биллинга из-за сбоя шлюза',
      isRead: false,
    },
    {
      userId: agent1.id,
      requestId: req3.id,
      type: 'sla_warning',
      title: `Приближается дедлайн SLA по заявке #${req3.id}`,
      message: 'До истечения срока решения осталось менее 1 часа',
      isRead: false,
    },
  ])

  console.log('Seed успешно выполнен!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Ошибка seed:', err)
  process.exit(1)
})
