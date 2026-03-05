import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'storage', 'data.db')

const sqlite = new Database(DB_PATH)
// 启用 WAL 模式提升并发性能
sqlite.pragma('journal_mode = WAL')

export const db = drizzle(sqlite, { schema })
