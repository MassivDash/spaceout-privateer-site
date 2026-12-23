// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://privateer.spaceout.pl',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Open Sans',
      cssVariable: '--font-open-sans',
      fallbacks: ['Segoe UI', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/OpenSans-Light.woff2'], weight: 300, style: 'normal' },
          { src: ['./src/assets/fonts/OpenSans-Regular.woff2'], weight: 400, style: 'normal' },
          { src: ['./src/assets/fonts/OpenSans-Bold.woff2'], weight: 700, style: 'normal' },
        ],
      },
    },
  ],
});
