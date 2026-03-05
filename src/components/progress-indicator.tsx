'use client'

import { Progress } from '@/components/ui/progress'

interface ProgressIndicatorProps {
  status: string
  totalLessons: number
  doneLessons: number
}

const statusMessages: Record<string, string> = {
  uploaded: '已上传，等待解析',
  parsing: '正在解析教材...',
  parsed: '解析完成，等待生成课件',
  generating: '正在生成课件...',
  done: '全部完成',
  error: '处理出错',
}

export function ProgressIndicator({ status, totalLessons, doneLessons }: ProgressIndicatorProps) {
  const message = statusMessages[status] || status
  const progress = totalLessons > 0 ? (doneLessons / totalLessons) * 100 : 0

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">{message}</span>
        {totalLessons > 0 && (
          <span className="text-gray-400">{doneLessons} / {totalLessons}</span>
        )}
      </div>
      {totalLessons > 0 && <Progress value={progress} className="h-2" />}
    </div>
  )
}
