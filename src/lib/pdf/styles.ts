// 卡通风格配色方案
export const colors = {
  coral: '#FF6B6B',
  mint: '#4ECDC4',
  lemon: '#FFE66D',
  purple: '#A78BFA',
  sky: '#60A5FA',
  background: '#FFF9F0',
  textPrimary: '#2D3748',
  textSecondary: '#4A5568',
  white: '#FFFFFF',
  lightGray: '#F7FAFC',
  border: '#E2E8F0',
}

// 不同页面类型的主色调
export const pageColors = {
  cover: colors.coral,
  content: colors.sky,
  example: colors.mint,
  interactive: colors.purple,
  summary: colors.lemon,
}

// 习题难度对应颜色
export const difficultyColors = {
  basic: colors.mint,
  intermediate: colors.sky,
  challenge: colors.coral,
}

// 难度标签文字
export const difficultyLabels = {
  basic: '基础',
  intermediate: '提高',
  challenge: '挑战',
}
