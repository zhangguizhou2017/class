import { renderToBuffer, Font } from '@react-pdf/renderer'
import React from 'react'
import path from 'path'
import fs from 'fs'
import type { SlideContent, ExerciseContent, AnswerContent } from '../types'
import { SlidesTemplate } from './templates/slides-template'
import { ExercisesTemplate } from './templates/exercises-template'
import { AnswersTemplate } from './templates/answers-template'

// 注册中文字体（可变字体，同一文件支持多种字重）
const FONT_PATH = path.join(process.cwd(), 'public', 'fonts', 'NotoSansSC-Regular.ttf')

let fontRegistered = false

function ensureFontRegistered() {
  if (fontRegistered) return

  if (!fs.existsSync(FONT_PATH)) {
    throw new Error(`中文字体文件不存在: ${FONT_PATH}，请下载 Noto Sans SC 字体`)
  }

  Font.register({
    family: 'Noto Sans SC',
    fonts: [
      { src: FONT_PATH, fontWeight: 'normal' },
      { src: FONT_PATH, fontWeight: 'bold' },
    ],
  })

  fontRegistered = true
}

const OUTPUT_DIR = path.join(process.cwd(), 'storage', 'generated')

function ensureOutputDir() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }
}

// 渲染课件 PDF
export async function renderSlidesPdf(
  projectId: number,
  lessonId: number,
  data: SlideContent
): Promise<string> {
  ensureFontRegistered()
  ensureOutputDir()

  const buffer = await renderToBuffer(
    React.createElement(SlidesTemplate, { data })
  )
  const fileName = `slides_${projectId}_${lessonId}.pdf`
  const filePath = path.join(OUTPUT_DIR, fileName)
  fs.writeFileSync(filePath, buffer)
  return fileName
}

// 渲染习题 PDF
export async function renderExercisesPdf(
  projectId: number,
  lessonId: number,
  data: ExerciseContent
): Promise<string> {
  ensureFontRegistered()
  ensureOutputDir()

  const buffer = await renderToBuffer(
    React.createElement(ExercisesTemplate, { data })
  )
  const fileName = `exercises_${projectId}_${lessonId}.pdf`
  const filePath = path.join(OUTPUT_DIR, fileName)
  fs.writeFileSync(filePath, buffer)
  return fileName
}

// 渲染答案 PDF
export async function renderAnswersPdf(
  projectId: number,
  lessonId: number,
  data: AnswerContent
): Promise<string> {
  ensureFontRegistered()
  ensureOutputDir()

  const buffer = await renderToBuffer(
    React.createElement(AnswersTemplate, { data })
  )
  const fileName = `answers_${projectId}_${lessonId}.pdf`
  const filePath = path.join(OUTPUT_DIR, fileName)
  fs.writeFileSync(filePath, buffer)
  return fileName
}
