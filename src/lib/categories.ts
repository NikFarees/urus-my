import { CATEGORIES } from './schema';

/**
 * Category labels for the homepage directory.
 *
 * The homepage is organised by what a person is trying to do, not by which
 * agency owns the form, so these six headings are the only taxonomy a visitor
 * ever sees. They are deliberately the plain category words rather than
 * invented department-style names: a heading that claims more scope than the
 * site has ("semua urusan identiti") would be a promise the content cannot
 * keep while there are three procedures on the site.
 */

export type Category = (typeof CATEGORIES)[number];
export type CategoryLang = 'ms' | 'en';

export const CATEGORY_LABELS = {
  ms: {
    identiti: 'Identiti',
    kenderaan: 'Kenderaan',
    cukai: 'Cukai',
    perniagaan: 'Perniagaan',
    keluarga: 'Keluarga',
    kewangan: 'Kewangan',
  },
  en: {
    identiti: 'Identity',
    kenderaan: 'Vehicles',
    cukai: 'Tax',
    perniagaan: 'Business',
    keluarga: 'Family',
    kewangan: 'Money',
  },
} as const satisfies Record<CategoryLang, Record<Category, string>>;

/**
 * The order categories appear in. Fixed rather than alphabetical or
 * by-population, so the directory does not reshuffle itself every time a
 * procedure is added.
 */
export const CATEGORY_ORDER: readonly Category[] = CATEGORIES;

export function categoryLabel(category: Category, lang: CategoryLang = 'ms'): string {
  return CATEGORY_LABELS[lang][category];
}
