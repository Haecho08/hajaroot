
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    // 보안을 위해 클라이언트 주입 대신 서버리스 API에서 API_KEY를 관리하도록 설계를 변경했습니다.
    // 'process.env.API_KEY' 정의를 제거합니다.
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
});
