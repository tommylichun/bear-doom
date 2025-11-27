import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages 需要设置 base path
  // 格式: /仓库名称/
  // ⚠️ 部署前请将 'bear-doom' 改为你的实际仓库名称
  base: '/bear-doom/',
  build: {
    outDir: 'dist'
  }
})

