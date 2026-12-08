import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this project from /hf-ai-bot/.
export default defineConfig({
  plugins: [react()],
  base: '/hf-ai-bot/'
});
