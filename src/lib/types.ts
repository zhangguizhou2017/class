// 课程拆分结果
export interface ParsedLesson {
  order: number
  title: string
  description: string
  sourceContent: string
}

// 课件内容结构
export interface SlideContent {
  title: string
  pages: SlidePage[]
}

export interface SlidePage {
  type: 'cover' | 'content' | 'example' | 'interactive' | 'summary'
  title: string
  content: string[]
  // 例题或互动内容
  examples?: ExampleItem[]
  // 知识要点
  keyPoints?: string[]
}

export interface ExampleItem {
  question: string
  solution: string[]
  answer: string
}

// 习题内容结构
export interface ExerciseContent {
  title: string
  exercises: Exercise[]
}

export interface Exercise {
  number: number
  // basic / intermediate / challenge
  difficulty: 'basic' | 'intermediate' | 'challenge'
  question: string
  // 留给学生的书写空间行数
  blankLines: number
}

// 答案内容结构
export interface AnswerContent {
  title: string
  answers: AnswerItem[]
}

export interface AnswerItem {
  number: number
  answer: string
  steps: string[]
  // 易错提示
  tips?: string
}

// API 响应格式
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
