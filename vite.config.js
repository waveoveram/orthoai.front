import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import basicSsl from '@vitejs/plugin-basic-ssl' // اضافه کردن این خط

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), basicSsl()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true, // اجازه دسترسی به شبکه
    https: true, // فعال‌سازی HTTPS برای دوربین
    proxy: {
      '/api': {
        target: 'https://localhost:7190',
        changeOrigin: true,
        secure: false, // نادیده گرفتن خطای SSL دات‌نت در محیط توسعه
      },
      '/uploads': {
        target: 'https://localhost:7190',
        changeOrigin: true,
        secure: false,
      }
    },
    fs: {
      allow: ['..'],
    },
  },
})