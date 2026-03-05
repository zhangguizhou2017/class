import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const STORAGE_DIR = path.join(process.cwd(), 'storage')
const DB_PATH = path.join(STORAGE_DIR, 'data.db')

// 确保 storage 目录存在
if (!fs.existsSync(STORAGE_DIR)) {
  fs.mkdirSync(STORAGE_DIR, { recursive: true })
}

const sqlite = new Database(DB_PATH)
sqlite.pragma('journal_mode = WAL')

// 手动创建表（简单项目不需要 drizzle-kit migrate）
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    original_file_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'uploaded',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id INTEGER NOT NULL REFERENCES projects(id),
    "order" INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    source_content TEXT,
    slides_content TEXT,
    exercises_content TEXT,
    answers_content TEXT,
    slides_pdf_path TEXT,
    exercises_pdf_path TEXT,
    answers_pdf_path TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    FOREIGN KEY (project_id) REFERENCES projects(id)
  );
`)

sqlite.close()
console.log('数据库初始化完成:', DB_PATH)
