import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import vercel from './vercel.json';

export default defineConfig({
  plugins: [react()],
  // `npm run preview` sends the same security headers as the live site.
  preview: { headers: Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value])) },
  test: { include: ['tests/**/*.test.ts'] },
});
