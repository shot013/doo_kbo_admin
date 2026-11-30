/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// GitHub Pages는 https://shot013.github.io/doo_kbo_admin/ 아래에서 제공되므로 base를 저장소 이름으로 둔다.
export default defineConfig({
  base: '/doo_kbo_admin/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
