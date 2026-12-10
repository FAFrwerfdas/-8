import { pgTable, serial, text, integer, boolean, timestamp, pgEnum } from 'drizzle-orm/pg-core'

export const roleEnum = pgEnum('user_role', ['Client', 'Operator', 'Agent', 'Admin'])
export const statusEnum = pgEnum('request_status', [
  'new',
  'assigned',
  'in_progress',
  'waiting_client',
  'escalated',
  'resolved',
  'closed',
])
export const priorityEnum = pgEnum('request_priority', ['critical', 'high', 'normal', 'low'])

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  contactEmail: text('contact_email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  fullName: text('full_name').notNull(),
  role: roleEnum('role').notNull().default('Client'),
  isActive: boolean('is_active').notNull().default(true),
  customerId: integer('customer_id').references(() => customers.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
})

export const slaPolicies = pgTable('sla_policies', {
  id: serial('id').primaryKey(),
  priority: priorityEnum('priority').notNull().unique(),
  responseMinutes: integer('response_minutes').notNull(),
  resolutionHours: integer('resolution_hours').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const requests = pgTable('requests', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  status: statusEnum('status').notNull().default('new'),
  priority: priorityEnum('priority').notNull().default('normal'),
  escalationReason: text('escalation_reason'),
  slaDueAt: timestamp('sla_due_at'),
  customerId: integer('customer_id')
    .notNull()
    .references(() => customers.id, { onDelete: 'cascade' }),
  categoryId: integer('category_id')
    .notNull()
    .references(() => categories.id, { onDelete: 'restrict' }),
  authorId: integer('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  assigneeId: integer('assignee_id').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const comments = pgTable('comments', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id')
    .notNull()
    .references(() => requests.id, { onDelete: 'cascade' }),
  authorId: integer('author_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  content: text('content').notNull(),
  isInternal: boolean('is_internal').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const attachments = pgTable('attachments', {
  id: serial('id').primaryKey(),
  requestId: integer('request_id')
    .notNull()
    .references(() => requests.id, { onDelete: 'cascade' }),
  uploaderId: integer('uploader_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  contentBase64: text('content_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  requestId: integer('request_id').references(() => requests.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), 
  title: text('title').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
