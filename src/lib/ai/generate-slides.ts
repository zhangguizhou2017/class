import { getAIClient, AI_MODEL } from './client'
import type { SlideContent } from '../types'

// 生成课件内容
export async function generateSlides(
  lessonTitle: string,
  lessonDescription: string,
  sourceContent: string
): Promise<SlideContent> {
  const client = getAIClient()

  const response = await client.messages.create({
    model: AI_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: `你是一位经验丰富的小学数学教师，正在制作教学课件。

课程信息：
- 标题：${lessonTitle}
- 描述：${lessonDescription}
- 教材内容：${sourceContent}

请为这节课生成完整的教学课件内容。课件结构如下：
1. 封面页（cover）：课程标题
2. 内容页（content）：知识点讲解，每个重要概念一页，用简洁有趣的语言
3. 例题页（example）：2-3 道典型例题，包含详细解题步骤
4. 互动页（interactive）：课堂互动问题或思考题
5. 总结页（summary）：本课知识要点回顾

要求：
- 语言生动活泼，适合小学生
- 数学公式用文字描述清楚
- 每页内容不要太多，适合课件展示

请严格返回以下 JSON 格式（不要包含其他文字）：
{
  "title": "课程标题",
  "pages": [
    {
      "type": "cover",
      "title": "封面标题",
      "content": ["副标题或引导语"]
    },
    {
      "type": "content",
      "title": "知识点标题",
      "content": ["要点1", "要点2"],
      "keyPoints": ["关键概念"]
    },
    {
      "type": "example",
      "title": "例题",
      "content": ["引导语"],
      "examples": [
        {
          "question": "题目",
          "solution": ["步骤1", "步骤2"],
          "answer": "最终答案"
        }
      ]
    },
    {
      "type": "interactive",
      "title": "想一想",
      "content": ["互动问题"]
    },
    {
      "type": "summary",
      "title": "今日总结",
      "content": ["总结要点"],
      "keyPoints": ["核心知识点"]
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
