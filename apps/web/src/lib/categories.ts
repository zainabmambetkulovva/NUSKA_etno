import 'server-only';

import type { CategoryNode } from '@nuska/types';

import { serverApiSafe } from '@/lib/api/server';

/**
 * The catalog's sections, used when the API does not answer (it sleeps on the
 * free plan): the menu, the footer and the home page must never show an empty
 * «Catalog». These are the sections the shop is created with; the real list
 * from the database (with the admin's changes) replaces them as soon as the
 * API answers.
 */
const BUILT_IN: { slug: string; ky: string; ru: string }[] = [
  { slug: 'national-sweets', ky: 'Улуттук таттуулар', ru: 'Национальные сладости' },
  { slug: 'dairy-products', ky: 'Сүт азыктары', ru: 'Молочные продукты' },
  { slug: 'traditional-dishes', ky: 'Салттуу тамактар', ru: 'Традиционные блюда' },
  { slug: 'meat-products', ky: 'Эт азыктары', ru: 'Мясные продукты' },
  { slug: 'natural-honey', ky: 'Табигый бал', ru: 'Натуральный мёд' },
  { slug: 'drinks', ky: 'Суусундуктар', ru: 'Напитки' },
];

/** The last real list this server instance received, per language. */
const lastKnown = new Map<string, CategoryNode[]>();

export async function getCategories(locale: 'ky' | 'ru'): Promise<CategoryNode[]> {
  const fresh = await serverApiSafe<CategoryNode[]>('/categories', locale, []);
  if (fresh.length > 0) {
    lastKnown.set(locale, fresh);
    return fresh;
  }
  return (
    lastKnown.get(locale) ??
    BUILT_IN.map((c, i) => ({
      id: c.slug,
      slug: c.slug,
      name: c[locale],
      description: null,
      imageUrl: null,
      sortOrder: i + 1,
      productCount: 0,
      children: [],
    }))
  );
}
