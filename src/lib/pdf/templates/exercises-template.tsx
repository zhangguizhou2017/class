import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import type { ExerciseContent } from '../../types'
import { colors, difficultyColors, difficultyLabels } from '../styles'

const styles = StyleSheet.create({
  page: {
    backgroundColor: colors.background,
    padding: 40,
    fontFamily: 'Noto Sans SC',
  },
  header: {
    backgroundColor: colors.sky,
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
  headerSubtitle: {
    fontSize: 12,
    color: colors.white,
    textAlign: 'center',
    marginTop: 4,
    opacity: 0.9,
  },
  exerciseItem: {
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  numberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  numberText: {
    fontSize: 14,
    color: colors.white,
    fontWeight: 'bold',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },
  difficultyText: {
    fontSize: 10,
    color: colors.white,
  },
  questionText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 1.8,
    marginBottom: 8,
  },
  blankLine: {
    borderBottom: `1 dashed ${colors.border}`,
    height: 28,
    marginBottom: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 40,
    fontSize: 10,
    color: colors.textSecondary,
  },
  nameField: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  nameLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  nameLine: {
    borderBottom: `1 solid ${colors.textSecondary}`,
    width: 120,
    marginLeft: 8,
  },
})

interface ExercisesTemplateProps {
  data: ExerciseContent
}

export function ExercisesTemplate({ data }: ExercisesTemplateProps) {
  // 按每页约 4-5 题分页
  const ITEMS_PER_PAGE = 4
  const pages: typeof data.exercises[] = []
  for (let i = 0; i < data.exercises.length; i += ITEMS_PER_PAGE) {
    pages.push(data.exercises.slice(i, i + ITEMS_PER_PAGE))
  }

  return (
    <Document>
      {pages.map((pageExercises, pageIndex) => (
        <Page key={pageIndex} size="A4" style={styles.page}>
          {/* 首页标题 */}
          {pageIndex === 0 && (
            <>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>{data.title}</Text>
                <Text style={styles.headerSubtitle}>认真思考，仔细作答</Text>
              </View>
              <View style={styles.nameField}>
                <Text style={styles.nameLabel}>姓名：</Text>
                <View style={styles.nameLine} />
                <Text style={{ ...styles.nameLabel, marginLeft: 24 }}>日期：</Text>
                <View style={styles.nameLine} />
              </View>
            </>
          )}

          {/* 题目列表 */}
          {pageExercises.map((exercise) => {
            const diffColor = difficultyColors[exercise.difficulty]
            const diffLabel = difficultyLabels[exercise.difficulty]

            return (
              <View key={exercise.number} style={styles.exerciseItem}>
                {/* 题号 + 难度 */}
                <View style={styles.exerciseHeader}>
                  <View style={{ ...styles.numberCircle, backgroundColor: diffColor }}>
                    <Text style={styles.numberText}>{exercise.number}</Text>
                  </View>
                  <View style={{ ...styles.difficultyBadge, backgroundColor: diffColor }}>
                    <Text style={styles.difficultyText}>{diffLabel}</Text>
                  </View>
                </View>

                {/* 题目 */}
                <Text style={styles.questionText}>{exercise.question}</Text>

                {/* 书写空间 */}
                {Array.from({ length: exercise.blankLines }).map((_, i) => (
                  <View key={i} style={styles.blankLine} />
                ))}

                <View style={styles.divider} />
              </View>
            )
          })}

          {/* 页码 */}
          <Text style={styles.pageNumber}>{pageIndex + 1} / {pages.length}</Text>
        </Page>
      ))}
    </Document>
  )
}
