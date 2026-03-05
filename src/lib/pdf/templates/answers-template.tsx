import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { AnswerContent } from '../../types'
import { colors } from '../styles'

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    padding: 40,
    fontFamily: 'Noto Sans SC',
  },
  header: {
    backgroundColor: colors.mint,
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    color: colors.white,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  answerItem: {
    marginBottom: 16,
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    borderLeft: `4 solid ${colors.mint}`,
  },
  answerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  numberCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.mint,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  numberText: {
    fontSize: 12,
    color: colors.white,
    fontWeight: 'bold',
  },
  answerLabel: {
    fontSize: 14,
    color: colors.coral,
    fontWeight: 'bold',
  },
  answerValue: {
    fontSize: 14,
    color: colors.coral,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stepsTitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stepText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 1.6,
    marginBottom: 2,
    paddingLeft: 12,
  },
  tipBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    padding: 8,
    marginTop: 8,
    borderLeft: `3 solid ${colors.lemon}`,
  },
  tipText: {
    fontSize: 11,
    color: '#92400E',
  },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 40,
    fontSize: 10,
    color: colors.textSecondary,
  },
})

interface AnswersTemplateProps {
  data: AnswerContent
}

export function AnswersTemplate({ data }: AnswersTemplateProps) {
  // 按每页约 4 题分页
  const ITEMS_PER_PAGE = 4
  const pages: typeof data.answers[] = []
  for (let i = 0; i < data.answers.length; i += ITEMS_PER_PAGE) {
    pages.push(data.answers.slice(i, i + ITEMS_PER_PAGE))
  }

  return (
    <Document>
      {pages.map((pageAnswers, pageIndex) => (
        <Page key={pageIndex} size="A4" style={styles.page}>
          {/* 首页标题 */}
          {pageIndex === 0 && (
            <View style={styles.header}>
              <Text style={styles.headerTitle}>{data.title}</Text>
            </View>
          )}

          {/* 答案列表 */}
          {pageAnswers.map((answer) => (
            <View key={answer.number} style={styles.answerItem}>
              {/* 题号 */}
              <View style={styles.answerHeader}>
                <View style={styles.numberCircle}>
                  <Text style={styles.numberText}>{answer.number}</Text>
                </View>
                <Text style={styles.answerLabel}>答案：{answer.answer}</Text>
              </View>

              {/* 解题步骤 */}
              <Text style={styles.stepsTitle}>解题过程：</Text>
              {answer.steps.map((step, i) => (
                <Text key={i} style={styles.stepText}>{step}</Text>
              ))}

              {/* 易错提示 */}
              {answer.tips && (
                <View style={styles.tipBox}>
                  <Text style={styles.tipText}>{'* '}易错提示：{answer.tips}</Text>
                </View>
              )}
            </View>
          ))}

          {/* 页码 */}
          <Text style={styles.pageNumber}>{pageIndex + 1} / {pages.length}</Text>
        </Page>
      ))}
    </Document>
  )
}
