'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, Download, Loader2, Eye } from 'lucide-react'
import type { Lesson } from '@/lib/db/schema'

interface LessonListProps {
  lessons: Lesson[]
  projectId: number
  onRefresh: () => void
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待生成', variant: 'outline' },
  generating: { label: '生成中', variant: 'secondary' },
  done: { label: '已完成', variant: 'default' },
  error: { label: '失败', variant: 'destructive' },
}

export function LessonList({ lessons, projectId, onRefresh }: LessonListProps) {
  const [generating, setGenerating] = useState(false)
  const [renderingId, setRenderingId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 批量生成所有课程内容
  const handleGenerateAll = async () => {
    setGenerating(true)
    setError(null)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error)
      }
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败')
    } finally {
      setGenerating(false)
    }
  }

  // 渲染单个课程的 PDF
  const handleRenderPdf = async (lessonId: number) => {
    setRenderingId(lessonId)
    setError(null)
    try {
      const res = await fetch('/api/render-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId }),
      })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error)
      }
      onRefresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF 渲染失败')
    } finally {
      setRenderingId(null)
    }
  }

  const hasPendingLessons = lessons.some(l => l.status === 'pending')
  const hasDoneLessons = lessons.some(l => l.status === 'done')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">课程列表（{lessons.length} 节课）</h2>
        <div className="flex gap-2">
          {hasPendingLessons && (
            <Button onClick={handleGenerateAll} disabled={generating}>
              {generating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {generating ? '生成中...' : '生成全部课件'}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">{error}</div>
      )}

      <div className="grid gap-4">
        {lessons.map((lesson) => {
          const status = statusMap[lesson.status] || statusMap.pending
          const isDone = lesson.status === 'done'
          const hasPdf = lesson.slidesPdfPath && lesson.exercisesPdfPath && lesson.answersPdfPath
          const isRendering = renderingId === lesson.id

          return (
            <Card key={lesson.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-700 rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                      {lesson.order}
                    </span>
                    {lesson.title}
                  </CardTitle>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {lesson.description && (
                  <p className="text-sm text-gray-500 mb-3">{lesson.description}</p>
                )}

                {isDone && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {!hasPdf ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRenderPdf(lesson.id)}
                        disabled={isRendering}
                      >
                        {isRendering ? (
                          <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                        ) : (
                          <FileText className="w-4 h-4 mr-1" />
                        )}
                        生成 PDF
                      </Button>
                    ) : (
                      <>
                        <Button size="sm" variant="outline" asChild>
                          <a href={`/api/download/${lesson.slidesPdfPath}`} target="_blank">
                            <Eye className="w-4 h-4 mr-1" />
                            课件
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <a href={`/api/download/${lesson.exercisesPdfPath}`} target="_blank">
                            <Eye className="w-4 h-4 mr-1" />
                            习题
                          </a>
                        </Button>
                        <Button size="sm" variant="outline" asChild>
                          <a href={`/api/download/${lesson.answersPdfPath}`} target="_blank">
                            <Eye className="w-4 h-4 mr-1" />
                            答案
                          </a>
                        </Button>
                        <Button size="sm" variant="ghost" asChild>
                          <a href={`/api/download/${lesson.slidesPdfPath}`} download>
                            <Download className="w-4 h-4 mr-1" />
                            下载全部
                          </a>
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
