import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/handbooks-lab/', // GitHub Pages 子路径部署：资源必须挂子路径，否则 JS 404 白屏
  build: { outDir: 'dist' },
});
