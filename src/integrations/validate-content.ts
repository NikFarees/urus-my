import path from 'node:path';
import type { AstroIntegration } from 'astro';
import { validateProceduresCollections } from '../lib/validate-content';

/**
 * Astro integration that cross-validates the `procedures` and `procedures-en`
 * content directories at the start of every build. Runs via the
 * `astro:build:start` hook (build only, not `astro dev`) so a bad file stops
 * `astro build` with a non-zero exit and a message naming the offending file,
 * rather than failing quietly or only at render time.
 */
export function validateContent(): AstroIntegration {
  return {
    name: 'validate-content',
    hooks: {
      'astro:build:start': ({ logger }) => {
        const root = process.cwd();
        const msDir = path.join(root, 'src/content/procedures');
        const enDir = path.join(root, 'src/content/procedures-en');
        logger.info('Validating procedures content…');
        validateProceduresCollections(msDir, enDir);
        logger.info('Content validation passed.');
      },
    },
  };
}
