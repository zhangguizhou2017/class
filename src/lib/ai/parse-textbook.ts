import { getAIClient, AI_MODEL } from './client'
import type { ParsedLesson } from '../types'

// 解析教材文本，拆分为课程列表
export async function parseTextbook(textContent: string): Promise<ParsedLesson[]> {
  const client = getAIClient()

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `你是一位经验丰富的小学数学教师。请分析以下教材内容，将其拆分为合理的课程列表。

每节课应该是一个独立的教学单元，包含明确的知识点。请根据教材的章节结构和知识点难度来划分。

要求：
1. 每节课时长约 40-45 分钟
2. 每节课有明确的教学目标
3. 按教材原始顺序排列
4. 返回 JSON 数组格式

请严格返回以下 JSON 格式（不要包含其他文字）：
[
  {
    "order": 1,
    "title": "课程标题",
    "description": "课程描述，包含本节课的主要知识点",
    "sourceContent": "对应的教材原文内容摘要"
  }
]

教材内容：
${textContent}`
      }
    ],
  })

  const text = response.content[0]
  if (text.type !== 'text') {
    throw new Error('AI 返回了非文本内容')
  }

  // 提取 JSON（可能被 markdown 代码块包裹）
  const jsonStr = extractJson(text.text)
  const lessons: ParsedLesson[] = JSON.parse(jsonStr)
  return lessons
}

// 使用 Claude Vision 解析扫描版 PDF 图片
export async function parseTextbookImages(images: string[]): Promise<string> {
  const client = getAIClient()

  const imageContent = images.map((base64) => ({
    type: 'image' as const,
    source: {
      type: 'base64' as const,
      media_type: 'image/png' as const,
      data: base64,
    },
  }))

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 8192,
    messages: [
      {
        role: 'user',
        content: [
          ...imageContent,
          {
            type: 'text',
            text: '请识别这些教材页面中的所有文字内容，包括标题、正文、公式、题目等。请按页面顺序完整输出所有文字内容。',
          },
        ],
      },
    ],
  })

  const text = response.content[0]
  if (text.type !== 'text') {
    throw new Error('AI 返回了非文本内容')
  }

  return text.text
}

function extractJson(text: string): string {
  // 尝试提取 markdown 代码块中的 JSON
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/)
  if (codeBlockMatch) {
    return codeBlockMatch[1].trim()
  }
  // 尝试直接匹配 JSON 数组
  const arrayMatch = text.match(/\[[\s\S]*\]/)
  if (arrayMatch) {
    return arrayMatch[0]
  }
  return text.trim()
}
