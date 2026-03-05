import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { SlideContent } from '../../types'
import { colors, pageColors } from '../styles'

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    padding: 40,
    fontFamily: 'Noto Sans SC',
  },
  // 封面样式
  coverPage: {
    backgroundColor: colors.coral,
    padding: 40,
    fontFamily: 'Noto Sans SC',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverTitle: {
    fontSize: 36,
    color: colors.white,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  coverSubtitle: {
    fontSize: 18,
    color: colors.white,
    textAlign: 'center',
    opacity: 0.9,
  },
  // 页面标题栏
  titleBar: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  titleText: {
    fontSize: 22,
    color: colors.white,
    fontWeight: 'bold',
  },
  // 内容区域
  contentBox: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    border: `1 solid ${colors.border}`,
  },
  contentText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 1.8,
    marginBottom: 6,
  },
  // 知识要点
  keyPointBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderLeft: `4 solid ${colors.lemon}`,
  },
  keyPointTitle: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  keyPointText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  // 例题样式
  exampleBox: {
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeft: `4 solid ${colors.mint}`,
  },
  questionText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  solutionStep: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    paddingLeft: 12,
  },
  answerText: {
    fontSize: 14,
    color: colors.coral,
    fontWeight: 'bold',
    marginTop: 8,
  },
  // 装饰元素
  decorLine: {
    height: 3,
    borderRadius: 2,
    marginVertical: 12,
  },
  // 页码
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 40,
    fontSize: 10,
    color: colors.textSecondary,
  },
  // 星星装饰
  starDecor: {
    fontSize: 16,
    color: colors.lemon,
    marginRight: 4,
  },
  // 编号圆圈
  numberCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  numberText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: 'bold',
  },
})

interface SlidesTemplateProps {
  data: SlideContent
}

export function SlidesTemplate({ data }: SlidesTemplateProps) {
  return (
    <Document>
      {data.pages.map((page, index) => {
        const pageColor = pageColors[page.type] || colors.sky

        if (page.type === 'cover') {
          return (
            <Page key={index} size="A4" style={{ ...styles.coverPage, backgroundColor: pageColor }}>
              <Text style={styles.coverTitle}>{page.title}</Text>
              {page.content.map((text, i) => (
                <Text key={i} style={styles.coverSubtitle}>{text}</Text>
              ))}
            </Page>
          )
        }

        return (
          <Page key={index} size="A4" style={styles.page}>
            {/* 标题栏 */}
            <View style={{ ...styles.titleBar, backgroundColor: pageColor }}>
              <Text style={styles.titleText}>{page.title}</Text>
            </View>

            {/* 内容 */}
            <View style={styles.contentBox}>
              {page.content.map((text, i) => (
                <Text key={i} style={styles.contentText}>{text}</Text>
              ))}
            </View>

            {/* 例题 */}
            {page.examples?.map((example, i) => (
              <View key={i} style={styles.exampleBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <View style={{ ...styles.numberCircle, backgroundColor: colors.mint }}>
                    <Text style={styles.numberText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.questionText}>{example.question}</Text>
                </View>
                {/* 分隔线 */}
                <View style={{ ...styles.decorLine, backgroundColor: colors.mint, opacity: 0.3 }} />
                {example.solution.map((step, j) => (
                  <Text key={j} style={styles.solutionStep}>{step}</Text>
                ))}
                <Text style={styles.answerText}>{example.answer}</Text>
              </View>
            ))}

            {/* 知识要点 */}
            {page.keyPoints && page.keyPoints.length > 0 && (
              <View style={styles.keyPointBox}>
                <Text style={styles.keyPointTitle}>{'* '}知识要点</Text>
                {page.keyPoints.map((point, i) => (
                  <Text key={i} style={styles.keyPointText}>{'  * '}{point}</Text>
                ))}
              </View>
            )}

            {/* 页码 */}
            <Text style={styles.pageNumber}>{index + 1} / {data.pages.length}</Text>
          </Page>
        )
      })}
    </Document>
  )
}
