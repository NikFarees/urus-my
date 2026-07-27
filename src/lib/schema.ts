import { z } from 'zod';

/**
 * Zod schemas for the `procedures` (Malay source of truth) and `proceduresEn`
 * (English translation) content collections.
 *
 * These are plain zod schemas (not imported from `astro:content`) on purpose:
 * `astro:content` is a virtual module that only resolves inside Astro's own
 * build/dev pipeline, so it cannot be imported from plain Node scripts or
 * `node:test` files. Keeping the schemas here lets both `src/content/config.ts`
 * and the unit tests import the exact same validation logic.
 */

export const CATEGORIES = [
  'identiti',
  'kenderaan',
  'cukai',
  'perniagaan',
  'keluarga',
  'kewangan',
] as const;

export const KEBAB_CASE_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const procedureVariantSchema = z.object({
  id: z.string().min(1),
  label_ms: z.string().min(1),
  label_en: z.string().min(1),
  fee: z.string().min(1),
  duration: z.string().min(1),
  can_do_online: z.boolean(),
  official_url: z.url(),
  /**
   * The "what do I bring" checklist for this variant, one string per tickable
   * item. It lives on the variant rather than on the procedure because a
   * counter renewal in Malaysia and a counter renewal in Singapore genuinely
   * ask for different papers, and a merged list makes the reader work out which
   * lines are theirs. At least one item is required: a variant nobody can
   * prepare for is not a variant worth offering.
   */
  documents: z.array(z.string().trim().min(1)).min(1),
});

export type ProcedureVariant = z.infer<typeof procedureVariantSchema>;

export const procedureSchema = z.object({
  id: z.string().regex(KEBAB_CASE_RE, 'id must be kebab-case'),
  title_ms: z.string().min(1),
  title_en: z.string().min(1),
  agency: z.string().min(1),
  agency_short: z.string().min(1),
  category: z.enum(CATEGORIES),
  last_verified: z.coerce.date(),
  verified_by: z.string().min(1),
  source_note: z.string().min(1).optional(),
  variants: z.array(procedureVariantSchema).min(1),
});

export type Procedure = z.infer<typeof procedureSchema>;

export const procedureEnVariantSchema = z.object({
  id: z.string().min(1),
  label_en: z.string().min(1),
  /**
   * The English translation of this variant's "what do I bring" checklist, one
   * string per tickable item, mirroring the Malay `documents` on the source of
   * truth. The checklist is the core artifact of the page, so an English reader
   * must be able to read it in English; leaving it on the Malay source and
   * rendering it untranslated was rejected for exactly that reason. The build
   * validator additionally requires that this list has the same number of items
   * as its Malay counterpart, so a translation cannot silently drop a line.
   *
   * IMPORTANT — this list is matched to the Malay `documents` by POSITION, not
   * by content: English item i is rendered as, and must be, the translation of
   * Malay item i in the corresponding `procedures` variant. There is no per-item
   * key, so nothing at build time can verify this beyond counting; a translator
   * who reorders this list while keeping the same number of items produces a
   * build that still passes and a checklist where every row after the swap is
   * mislabeled. Keep this list index-aligned to its Malay source by hand. See
   * `assertDocumentsParity` in `src/lib/validate-content.ts` for the one check
   * that does run (count only) and why a stronger check needs a bigger change.
   */
  documents: z.array(z.string().trim().min(1)).min(1),
});

export type ProcedureEnVariant = z.infer<typeof procedureEnVariantSchema>;

export const procedureEnSchema = z.object({
  id: z.string().regex(KEBAB_CASE_RE, 'id must be kebab-case'),
  variants: z.array(procedureEnVariantSchema).min(1),
});

export type ProcedureEn = z.infer<typeof procedureEnSchema>;
