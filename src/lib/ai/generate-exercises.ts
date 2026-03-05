import { getAIClient, AI_MODEL } from './client'
import type { ExerciseContent } from '../types'

// 生成习题
export async function generateExercises(
  lessonTitle: string,
  lessonDescription: string,
  sourceContent: string
): Promise<ExerciseContent> {
  const client = getAIClient()

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `你是一位经验丰富的小学数学教师，正在为学生出练习题。

课程信息：
- 标题：${lessonTitle}
- 描述：${lessonDescription}
- 教材内容：${sourceContent}

请为这节课生成 8-12 道练习题。难度分布：
- 基础题（basic）：约 40%，巩固基本概念
- 提高题（intermediate）：约 40%，灵活运用
- 挑战题（challenge）：约 20%，拓展思维

要求：
- 题目表述清晰，适合小学生理解
- 从易到难排列
- blankLines 表示给学生留的书写空间行数（简单题 2-3 行，复杂题 4-6 行）

请严格返回以下 JSON 格式（不要包含其他文字）：
{
  "title": "练习题标题",
  "exercises": [
    {
      "number": 1,
      "difficulty": "basic",
      "question": "题目内容",
      "blankLines": 3
    }
  ]
}`
      }
    ],
  })

  const text = response.content[0]
  if (text.type !== 'text') {
    throw new Error('AI 返回了非文本内容')
  }

  const jsonStr = extractJson(text.text)
  return JSON.parse(jsonStr)
}

function extractJson(text: string): string {
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim()
  }
  const objMatch = text.match(/\{[\s\S]*\}/)
  if (objMatch) {
    return objMatch[0]
  }
  return text.trim()
}
