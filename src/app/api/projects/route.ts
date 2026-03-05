import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function GET() {
  try {
    const list = db.select().from(projects).orderBy(desc(projects.createdAt)).all()
    return NextResponse.json({ success: true, data: list })
  } catch (error) {
    const message = error instanceof Error ? error.message : '获取项目列表失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
