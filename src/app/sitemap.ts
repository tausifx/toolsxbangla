import type { MetadataRoute } from 'next';
import { SEEDS } from '@/lib/seed-data';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export const revalidate = 3600; // Cache sitemap for 1 hour (Vercel Free Plan friendly)

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://toolsxbangla.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${BASE_URL}/resources`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/tutorials`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/courses`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/videos`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/links`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  let dynamicItems: { kind: string; slug: string; created_at?: string }[] = [];
  if (isSupabaseConfigured && supabase) {
    try {
      const { data } = await supabase
        .from('items')
        .select('kind, slug, created_at')
        .eq('published', true)
        .in('kind', ['resources', 'tutorials', 'courses']);
      if (data && data.length > 0) {
        dynamicItems = data;
      }
    } catch {
      // fallback to seeds
    }
  }

  if (dynamicItems.length === 0) {
    dynamicItems = [
      ...SEEDS.resources.map((r) => ({ kind: 'resources', slug: r.slug, created_at: r.createdAt })),
      ...SEEDS.tutorials.map((t) => ({ kind: 'tutorials', slug: t.slug, created_at: t.createdAt })),
      ...SEEDS.courses.map((c) => ({ kind: 'courses', slug: c.slug, created_at: c.createdAt })),
    ];
  }

  const dynamicRoutes: MetadataRoute.Sitemap = dynamicItems.map((it) => ({
    url: `${BASE_URL}/${it.kind}/${it.slug}`,
    lastModified: it.created_at ? new Date(it.created_at) : now,
    changeFrequency: 'weekly',
    priority: it.kind === 'resources' ? 0.85 : 0.8,
  }));

  return [...staticRoutes, ...dynamicRoutes];
}
