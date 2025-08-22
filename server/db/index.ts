import { drizzle } from 'drizzle-orm/bun-sqlite'
import { Database } from 'bun:sqlite'
import * as schema from './schema'
import { SQLITE_DB_PATH } from '../../shared/constants'

const sqlite = new Database(SQLITE_DB_PATH, { create: true })

// Enable WAL mode for better performance
sqlite.exec('PRAGMA journal_mode = WAL;')
sqlite.exec('PRAGMA synchronous = NORMAL;')
sqlite.exec('PRAGMA busy_timeout = 5000;')

export const db = drizzle(sqlite, { schema })
