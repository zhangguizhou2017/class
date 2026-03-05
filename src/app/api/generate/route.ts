import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects, lessons } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { generateSlides } from '@/lib/ai/generate-slides'
import { generateExercises } from '@/lib/ai/generate-exercises'
import { generateAnswers } from '@/lib/ai/generate-answers'

export async function POST(request: NextRequest) {
  try {
    const { projectId, lessonId } = await request.json()

    if (!projectId) {
      return NextResponse.json({ success: false, error: '缺少 projectId' }, { status: 400 })
    }

    // 获取要生成的课程列表
    const lessonList = lessonId
      ? [db.select().from(lessons).where(eq(lessons.id, lessonId)).get()].filter(Boolean)
      : db.select().from(lessons).where(eq(lessons.projectId, projectId)).all()

    if (lessonList.length === 0) {
      return NextResponse.json({ success: false, error: '没有找到课程' }, { status: 404 })
    }

    // 更新项目状态
    db.update(projects).set({ status: 'generating' }).where(eq(projects.id, projectId)).run()

    // 逐课生成
    for (const lesson of lessonList) {
      if (!lesson) continue

      db.update(lessons).set({ status: 'generating' }).where(eq(lessons.id, lesson.id)).run()

      try {
        // 1. 生成课件
        const slides = await generateSlides(
          lesson.title,
          lesson.description || '',
          lesson.sourceContent || ''
        )

        // 2. 生成习题
        const exercises = await generateExercises(
          lesson.title,
          lesson.description || '',
          lesson.sourceContent || ''
        )

        // 3. 生成答案
        const answers = await generateAnswers(lesson.title, exercises)

        // 保存内容
        db.update(lessons).set({
          slidesContent: JSON.stringify(slides),
          exercisesContent: JSON.stringify(exercises),
          answersContent: JSON.stringify(answers),
          status: 'done',
        }).where(eq(lessons.id, lesson.id)).run()
      } catch (error) {
        const msg = error instanceof Error ? error.message : '生成失败'
        db.update(lessons).set({ status: 'error' }).where(eq(lessons.id, lesson.id)).run()
        throw new Error(`课程 "${lesson.title}" 生成失败: ${msg}`)
      }
    }

    // 更新项目状态
    db.update(projects).set({ status: 'done' }).where(eq(projects.id, projectId)).run()

    // 返回更新后的课程列表
    const updatedLessons = db.select().from(lessons).where(eq(lessons.projectId, projectId)).all()

    return NextResponse.json({
      success: true,
      data: updatedLessons,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '生成失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
