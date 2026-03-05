'use client'

import { useCallback, useEffect, useState } from 'react'
import { UploadZone } from '@/components/upload-zone'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FolderOpen } from 'lucide-react'
import type { Project } from '@/lib/db/schema'

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  uploaded: { label: '已上传', variant: 'outline' },
  parsing: { label: '解析中', variant: 'secondary' },
  parsed: { label: '已解析', variant: 'secondary' },
  generating: { label: '生成中', variant: 'secondary' },
  done: { label: '已完成', variant: 'default' },
  error: { label: '失败', variant: 'destructive' },
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([])

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      if (data.success) {
        setProjects(data.data)
      }
    } catch {
      // 忽略错误
    }
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const handleUploadSuccess = useCallback((project: { id: number; name: string }) => {
    window.location.href = `/project/${project.id}`
  }, [])

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold mb-4">上传教材</h2>
        <UploadZone onUploadSuccess={handleUploadSuccess} />
      </section>

      {projects.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-4">我的项目</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => {
              const status = statusMap[project.status] || statusMap.uploaded
              return (
                <Card key={project.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{project.name}</CardTitle>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                      </span>
                      <Button size="sm" variant="ghost" asChild>
                        <a href={`/project/${project.id}`}>
                          <FolderOpen className="w-4 h-4 mr-1" />
                          查看
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
