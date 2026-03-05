import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const GENERATED_DIR = path.join(process.cwd(), 'storage', 'generated')

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params
    const fileName = pathSegments.join('/')

    // 防止路径穿越
    const filePath = path.join(GENERATED_DIR, fileName)
    if (!filePath.startsWith(GENERATED_DIR)) {
      return NextResponse.json({ success: false, error: '非法路径' }, { status: 403 })
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: false, error: '文件不存在' }, { status: 404 })
    }

    const fileBuffer = fs.readFileSync(filePath)

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(fileName)}"`,
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '下载失败'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
