import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects, lessons } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const projectId = parseInt(id)

    const project = db.select().from(projects).where(eq(projects.id, projectId)).get()
    if (!project) {
      return NextResponse.json({ success: false, error: '项目不存在' }, { status: 404 })
    }

    const lessonList = db.select().from(lessons).where(eq(lessons.projectId, projectId)).all()

    return NextResponse.json({
      success: true,
      data: { project, lessons: lessonList },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '获取项目详情失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
