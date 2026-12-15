import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from '../db/schema'

const connectionString = process.env.DATABASE_URL || ''
const isLocalDb
  = connectionString.includes('localhost')
    || connectionString.includes('127.0.0.1')
    || connectionString.includes('@db:')
    || connectionString.includes('sslmode=disable')

const pool = new pg.Pool({
  connectionString,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
})

export const db = drizzle(pool, { schema })
