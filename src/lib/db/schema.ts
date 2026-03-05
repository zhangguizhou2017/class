import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

// 项目表
export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  originalFileName: text('original_file_name').notNull(),
  // uploaded → parsing → parsed → generating → done → error
  status: text('status').notNull().default('uploaded'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
})

// 课程表
export const lessons = sqliteTable('lessons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  projectId: integer('project_id').notNull().references(() => projects.id),
  order: integer('order').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  // 教材原文内容
  sourceContent: text('source_content'),
  // AI 生成的结构化内容（JSON）
  slidesContent: text('slides_content'),
  exercisesContent: text('exercises_content'),
  answersContent: text('answers_content'),
  // 生成的 PDF 文件路径
  slidesPdfPath: text('slides_pdf_path'),
  exercisesPdfPath: text('exercises_pdf_path'),
  answersPdfPath: text('answers_pdf_path'),
  // pending → generating → done → error
  status: text('status').notNull().default('pending'),
})

export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type Lesson = typeof lessons.$inferSelect
export type NewLesson = typeof lessons.$inferInsert
