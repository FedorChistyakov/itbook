import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Клиент живёт на :3337 (вместо заезженных 5173/3000).
// API снаружи (docker compose: server "3338:3000") ходит на :3338,
// внутри контейнеров сервер по-прежнему слушает :3000 — на этом
// завязаны nginx-прокси и тесты-ворота check.sh, их не трогаем.
// Цель прокси можно переопределить: VITE_API_TARGET=http://localhost:3338 npm run dev
const apiTarget = process.env.VITE_API_TARGET || 'http://localhost:3338';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3337,
    strictPort: true,
    proxy: {
      '/api': apiTarget,
      '/uploads': apiTarget,
    },
  },
  preview: {
    port: 3337,
    strictPort: true,
  },
});
