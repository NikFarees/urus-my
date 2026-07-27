import { defineConfig } from 'astro/config';
import { validateContent } from './src/integrations/validate-content';
import { generateOgImages } from './src/integrations/generate-og';
import { generateServiceWorker } from './src/integrations/generate-sw';

export default defineConfig({
  site: 'https://urus.my',
  output: 'static',
  // `validateContent` runs at build start; the OG images and the service worker
  // are emitted at build end, once `dist` exists to scan and write into.
  integrations: [validateContent(), generateOgImages(), generateServiceWorker()],
});
