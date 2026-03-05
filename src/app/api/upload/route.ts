import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import fs from 'fs'
import path from 'path'

const STORAGE_DIR = path.join(process.cwd(), 'storage', 'uploads')

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ success: false, error: '未选择文件' }, { status: 400 })
    }

    if (!file.name.endsWith('.pdf')) {
      return NextResponse.json({ success: false, error: '仅支持 PDF 文件' }, { status: 400 })
    }

    // 确保上传目录存在
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true })
    }

    // 保存文件
    const buffer = Buffer.from(await file.arrayBuffer())
    const fileName = `${Date.now()}-${file.name}`
    const filePath = path.join(STORAGE_DIR, fileName)
    fs.writeFileSync(filePath, buffer)

    // 创建项目记录
    const projectName = file.name.replace('.pdf', '')
    const result = db.insert(projects).values({
      name: projectName,
      originalFileName: fileName,
    }).returning().get()

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '上传失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
