'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LessonList } from '@/components/lesson-list'
import { ProgressIndicator } from '@/components/progress-indicator'
import { Loader2, ArrowLeft, BookOpen } from 'lucide-react'
import type { Project, Lesson } from '@/lib/db/schema'

export default function ProjectPage() {
  const params = useParams()
  const projectId = Number(params.id)

  const [project, setProject] = useState<Project | null>(null)
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [parsing, setParsing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProject = useCallback(async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`)
      const data = await res.json()
      if (data.success) {
        setProject(data.data.project)
        setLessons(data.data.lessons)
      } else {
        setError(data.error)
      }
    } catch {
      setError('加载失败')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    fetchProject()
  }, [fetchProject])

  // 解析教材
  const handleParse = async () => {
    setParsing(true)
    setError(null)
    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const data = await res.json()
      if (!data.success) {
        throw new Error(data.error)
      }
      // 刷新数据
      await fetchProject()
    } catch (err) {
      setError(err instanceof Error ? err.message : '解析失败')
    } finally {
      setParsing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">{error || '项目不存在'}</p>
        <Button variant="ghost" className="mt-4" asChild>
          <a href="/">返回首页</a>
        </Button>
      </div>
    )
  }

  const doneLessons = lessons.filter(l => l.status === 'done').length

  return (
    <div className="space-y-6">
      {/* 顶部导航 */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <a href="/">
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </a>
        </Button>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            {project.name}
          </h1>
          <p className="text-sm text-gray-400">{project.originalFileName}</p>
        </div>
      </div>

      {/* 进度指示 */}
      <ProgressIndicator
        status={project.status}
        totalLessons={lessons.length}
        doneLessons={doneLessons}
      />

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">{error}</div>
      )}

      {/* 操作区域 */}
      {project.status === 'uploaded' && (
        <div className="bg-white rounded-lg p-8 text-center border">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">PDF 已上传，点击下方按钮开始 AI 解析教材</p>
          <Button onClick={handleParse} disabled={parsing} size="lg">
            {parsing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {parsing ? '正在解析教材...' : '开始解析教材'}
          </Button>
        </div>
      )}

      {/* 课程列表 */}
      {lessons.length > 0 && (
        <LessonList
          lessons={lessons}
          projectId={projectId}
          onRefresh={fetchProject}
        />
      )}
    </div>
  )
}
