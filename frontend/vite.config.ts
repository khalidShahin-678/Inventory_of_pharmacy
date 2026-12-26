import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // host: true عشان الموبايل يفتح الصفحة من عنوان الكمبيوتر على نفس شبكة الواي فاي
    host: true,
    proxy: {
      // الفرونت بينادي /api، والبروكسي بيوصله للسبرينج في التطوير.
      // تقدر تغيّر العنوان بـ API_TARGET لو الباك إند على بورت تاني.
      '/api': process.env.API_TARGET ?? 'http://localhost:8080',
    },
  },
})
