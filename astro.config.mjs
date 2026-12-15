import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const productionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: process.env.SITE_URL ?? (productionUrl ? `https://${productionUrl}` : 'https://example.com'),
  output: 'static',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
