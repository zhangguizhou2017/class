import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects, lessons } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { parseTextbook, parseTextbookImages } from '@/lib/ai/parse-textbook'
import fs from 'fs'
import path from 'path'

const STORAGE_DIR = path.join(process.cwd(), 'storage', 'uploads')

export async function POST(request: NextRequest) {
  try {
    const { projectId } = await request.json()

    if (!projectId) {
      return NextResponse.json({ success: false, error: '缺少 projectId' }, { status: 400 })
    }

    // 获取项目信息
    const project = db.select().from(projects).where(eq(projects.id, projectId)).get()
    if (!project) {
      return NextResponse.json({ success: false, error: '项目不存在' }, { status: 404 })
    }

    // 更新状态为解析中
    db.update(projects).set({ status: 'parsing' }).where(eq(projects.id, projectId)).run()

    // 读取 PDF 文件
    const filePath = path.join(STORAGE_DIR, project.originalFileName)
    const fileBuffer = fs.readFileSync(filePath)

    // 尝试提取文本
    let textContent = ''
    try {
      const pdfParse = (await import('pdf-parse')).default
      const pdfData = await pdfParse(fileBuffer)
      textContent = pdfData.text
    } catch {
      // pdf-parse 失败，忽略
    }

    // 如果文本过少，可能是扫描版，用 Claude Vision
    const MIN_TEXT_LENGTH = 100
    if (textContent.trim().length < MIN_TEXT_LENGTH) {
      // 简化处理：将整个 PDF buffer 转为 base64 传给 Vision
      // 实际场景中应该逐页转图片
      const base64 = fileBuffer.toString('base64')
      textContent = await parseTextbookImages([base64])
    }

    if (!textContent.trim()) {
      db.update(projects).set({ status: 'error' }).where(eq(projects.id, projectId)).run()
      return NextResponse.json({ success: false, error: '无法提取 PDF 内容' }, { status: 400 })
    }

    // AI 解析教材，拆分课程
    const parsedLessons = await parseTextbook(textContent)

    // 保存课程列表
    for (const lesson of parsedLessons) {
      db.insert(lessons).values({
        projectId,
        order: lesson.order,
        title: lesson.title,
        description: lesson.description,
        sourceContent: lesson.sourceContent,
      }).run()
    }

    // 更新项目状态
    db.update(projects).set({ status: 'parsed' }).where(eq(projects.id, projectId)).run()

    // 返回课程列表
    const savedLessons = db.select().from(lessons).where(eq(lessons.projectId, projectId)).all()

    return NextResponse.json({
      success: true,
      data: { project: { ...project, status: 'parsed' }, lessons: savedLessons },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '解析失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
