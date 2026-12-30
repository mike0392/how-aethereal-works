import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig(({ mode }) => {
  const isGhPages = mode === 'gh-pages';
  return {
    base: isGhPages ? './' : '/',
    plugins: isGhPages
      ? [react(), tailwindcss()]
      : [react(), tailwindcss(), cloudflare()],
  };
});
