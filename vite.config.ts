import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// 纯静态站点：base 设为相对路径，打包后可直接丢到任意静态托管（含子目录）
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
