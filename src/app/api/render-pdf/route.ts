import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { lessons } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { renderSlidesPdf, renderExercisesPdf, renderAnswersPdf } from '@/lib/pdf/renderer'
import type { SlideContent, ExerciseContent, AnswerContent } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const { lessonId } = await request.json()

    if (!lessonId) {
      return NextResponse.json({ success: false, error: '缺少 lessonId' }, { status: 400 })
    }

    const lesson = db.select().from(lessons).where(eq(lessons.id, lessonId)).get()
    if (!lesson) {
      return NextResponse.json({ success: false, error: '课程不存在' }, { status: 404 })
    }

    if (!lesson.slidesContent || !lesson.exercisesContent || !lesson.answersContent) {
      return NextResponse.json({ success: false, error: '课程内容尚未生成' }, { status: 400 })
    }

    const slidesData: SlideContent = JSON.parse(lesson.slidesContent)
    const exercisesData: ExerciseContent = JSON.parse(lesson.exercisesContent)
    const answersData: AnswerContent = JSON.parse(lesson.answersContent)

    // 渲染三个 PDF
    const [slidesPdf, exercisesPdf, answersPdf] = await Promise.all([
      renderSlidesPdf(lesson.projectId, lesson.id, slidesData),
      renderExercisesPdf(lesson.projectId, lesson.id, exercisesData),
      renderAnswersPdf(lesson.projectId, lesson.id, answersData),
    ])

    // 更新数据库中的 PDF 路径
    db.update(lessons).set({
      slidesPdfPath: slidesPdf,
      exercisesPdfPath: exercisesPdf,
      answersPdfPath: answersPdf,
    }).where(eq(lessons.id, lessonId)).run()

    return NextResponse.json({
      success: true,
      data: {
        slidesPdf,
        exercisesPdf,
        answersPdf,
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'PDF 渲染失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
