import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // 相对路径，方便挂到 GitHub Pages 子路径（如 /仓库名/）
  base: './',
  plugins: [vue()],
  server: {
    host: true,
    port: 5173,
  },
})

