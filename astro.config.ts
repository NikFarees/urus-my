import { defineConfig } from 'astro/config';
import { validateContent } from './src/integrations/validate-content';

export default defineConfig({
  site: 'https://urus.my',
  output: 'static',
  integrations: [validateContent()],
});
