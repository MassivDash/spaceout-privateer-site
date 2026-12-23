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
    {
      provider: fontProviders.local(),
      name: 'Paytone One',
      cssVariable: '--font-paytone',
      fallbacks: ['Arial Black', 'Helvetica Neue', 'Arial', 'sans-serif'],
      options: { variants: [{ src: ['./src/assets/fonts/PaytoneOne-Regular.woff2'], weight: 400, style: 'normal' }] },
    },
    {
      provider: fontProviders.local(),
      name: 'Satisfy',
      cssVariable: '--font-satisfy',
      fallbacks: ['Segoe Script', 'cursive'],
      options: { variants: [{ src: ['./src/assets/fonts/Satisfy-Regular.woff2'], weight: 400, style: 'normal' }] },
    },
  ],
});
