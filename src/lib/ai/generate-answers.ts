import { getAIClient, AI_MODEL } from './client'
import type { AnswerContent, ExerciseContent } from '../types'

// 生成答案和解题步骤
export async function generateAnswers(
  lessonTitle: string,
  exercises: ExerciseContent
): Promise<AnswerContent> {
  const client = getAIClient()

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `你是一位经验丰富的小学数学教师，正在编写习题答案。

课程：${lessonTitle}

习题列表：
${exercises.exercises.map(e => `第${e.number}题（${e.difficulty}）：${e.question}`).join('\n')}

请为每道题提供：
1. 正确答案
2. 详细的解题步骤（适合小学生理解）
3. 易错提示（如果有的话）

请严格返回以下 JSON 格式（不要包含其他文字）：
{
  "title": "答案标题",
  "answers": [
    {
      "number": 1,
      "answer": "最终答案",
      "steps": ["步骤1", "步骤2", "步骤3"],
      "tips": "易错提示（可选）"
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
