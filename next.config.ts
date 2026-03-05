import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // better-sqlite3 是 native 模块，需要在 server 端外部化
  serverExternalPackages: ['better-sqlite3', '@react-pdf/renderer'],
}

export default nextConfig
