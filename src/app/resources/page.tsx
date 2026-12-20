'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ResourceCard } from '@/components/ResourceCard';
import { MotionHero, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { bn } from '@/lib/seed-data';

const CATEGORIES = ['সব', 'AI Tools', 'Cyber Security', 'Tech Tips', 'Free Tools'];

export default function ResourcesPage() {
  const { items } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('সব');
  const [sort, setSort] = useState<'featured' | 'views' | 'downloads' | 'newest'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.resources.filter((r) => {
      if (!r.published) return false;
      if (category !== 'সব' && r.category !== category) return false;
      if (q) {
        const hay = `${r.title} ${r.desc} ${r.tags} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'views') return b.views - a.views;
      if (sort === 'downloads') return b.downloads - a.downloads;
      if (sort === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.downloads - a.downloads;
    });
  }, [items.resources, query, category, sort]);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section-sm">
        <MotionHero>
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                রিসোর্স লাইব্রেরি
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                যা দরকার, <span className="text-accent-text dark:text-brand-orange">সব ফ্রি।</span>
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-prose">
                AI টুলস, সাইবার সিকিউরিটি আর টেক টিপসের বাছাই করা গাইড — প্রতিটি ফাইল ফ্রি, সাপোর্ট করা ঐচ্ছিক।
              </p>
            </div>
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {bn(filtered.length)} টি রিসোর্স
            </span>
          </div>
        </MotionHero>

        <MotionHero delay={0.08}>
          <div className="mt-gutter-xl flex flex-col lg:flex-row lg:items-center gap-gutter-md pb-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
            <label className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-5 py-2.5 flex-1 max-w-md focus-within:border-brand-orange transition-colors">
              <Search className="w-5 h-5 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="রিসোর্স খুঁজুন…"
                className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:ring-0 outline-none"
              />
            </label>

            <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`btn-press rounded-full px-4 py-2 font-label text-label-md transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                        : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline hover:border-light-primary dark:hover:border-dark-primary hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <select
              aria-label="সাজান"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline px-5 py-2.5 font-label text-label-md text-light-on-surface dark:text-dark-on-surface focus:border-brand-orange shrink-0"
            >
              <option value="featured">বাছাই করা আগে</option>
              <option value="views">সবচেয়ে বেশি দেখা</option>
              <option value="downloads">সবচেয়ে বেশি ডাউনলোড</option>
              <option value="newest">সবচেয়ে নতুন</option>
            </select>
          </div>
        </MotionHero>

        {filtered.length === 0 ? (
          <div className="py-section-sm text-center">
            <p className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              কোনো রিসোর্স পাওয়া যায়নি
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('সব');
              }}
              className="btn-press mt-4 rounded-full bg-brand-orange text-on-brand-orange px-6 py-2.5 font-label text-label-md"
            >
              সব দেখুন
            </button>
          </div>
        ) : (
          <MotionStagger
            key={`${category}-${sort}-${query}`}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg mt-gutter-xl items-stretch"
          >
            {filtered.map((item) => (
              <MotionStaggerItem key={item.id} className="h-full">
                <ResourceCard item={item} badgeLabel="ফ্রি" />
              </MotionStaggerItem>
            ))}
          </MotionStagger>
        )}
      </main>

      <SiteFooter />
    </>
  );
}
