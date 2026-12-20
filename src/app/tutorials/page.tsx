'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BatteryCharging,
  Clock,
  Eye,
  Lock,
  PenLine,
  ScanText,
  Sparkles,
} from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionHero, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { bn, fmt } from '@/lib/seed-data';

const CATEGORIES = ['সব', 'AI Tools', 'Cyber Security', 'Tech Tips', 'Free Tools'];

function TutorialIcon({ slug }: { slug: string }) {
  if (slug.includes('hack')) return <Lock className="w-6 h-6 shrink-0 text-brand-orange" />;
  if (slug.includes('ocr') || slug.includes('image')) return <ScanText className="w-6 h-6 shrink-0" />;
  if (slug.includes('battery')) return <BatteryCharging className="w-6 h-6 shrink-0" />;
  if (slug.includes('chatgpt')) return <PenLine className="w-6 h-6 shrink-0" />;
  return <Sparkles className="w-6 h-6 shrink-0" />;
}

function getThumbClass(idx: number) {
  switch (idx % 4) {
    case 0:
      return 'bg-success text-on-success';
    case 1:
      return 'bg-light-inverse-surface text-light-inverse-on-surface';
    case 2:
      return 'bg-accent-soft text-on-accent-soft';
    default:
      return 'bg-brand-orange text-on-brand-orange';
  }
}

function getBadgeClass(category: string) {
  if (category === 'Cyber Security') return 'bg-success-soft text-on-success-soft';
  if (category === 'Tech Tips')
    return 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface';
  return 'bg-accent-soft text-on-accent-soft';
}

export default function TutorialsPage() {
  const { items } = useStore();
  const [category, setCategory] = useState('সব');

  const filtered = useMemo(() => {
    return items.tutorials.filter((t) => {
      if (!t.published) return false;
      if (category !== 'সব' && t.category !== category) return false;
      return true;
    });
  }, [items.tutorials, category]);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-sm">
        <MotionHero>
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                টিউটোরিয়াল
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                ধাপে ধাপে <span className="text-accent-text dark:text-brand-orange">শিখুন</span>
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-prose">
                ছোট ছোট গাইডে হাতে-কলমে — খুললেই বিস্তারিত ধাপ, ভিডিও আর দরকারি লিংক।
              </p>
            </div>
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {bn(filtered.length)} টি টিউটোরিয়াল
            </span>
          </div>
        </MotionHero>

        <MotionHero delay={0.08}>
          <div className="flex flex-wrap items-center gap-gutter-sm mt-gutter-xl pb-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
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
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline dark:border-dark-outline hover:border-light-primary'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </MotionHero>

        <MotionStagger
          key={category}
          className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-b border-light-outline-variant dark:border-dark-outline-variant"
        >
          {filtered.map((tut, idx) => (
            <MotionStaggerItem key={tut.id}>
              <Link
                href={`/tutorials/${tut.slug}`}
                className="group py-gutter-md sm:py-gutter-lg flex items-start sm:items-center gap-3 sm:gap-gutter-lg hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-low/50 px-2 sm:px-gutter-sm rounded-md transition-all"
              >
                <span className="hidden sm:block font-headline text-headline-md text-light-on-surface-variant dark:text-dark-on-surface-variant w-10 shrink-0 tabular-nums">
                  {bn(String(idx + 1).padStart(2, '0'))}
                </span>
                <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-md ${getThumbClass(idx)} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105`}>
                  <TutorialIcon slug={tut.slug} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-title text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
                    {tut.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-1 mt-1.5 font-label text-label-sm sm:text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${getBadgeClass(tut.category)}`}>
                      {tut.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      {tut.duration}
                    </span>
                    <span>{tut.level}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      {fmt(tut.views)}
                    </span>
                  </div>
                </div>
                <span className="hidden sm:flex w-11 h-11 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container items-center justify-center shrink-0 group-hover:bg-light-primary group-hover:text-light-on-primary dark:group-hover:bg-dark-primary dark:group-hover:text-dark-on-primary transition-colors">
                  <ArrowRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </MotionStaggerItem>
          ))}
        </MotionStagger>
      </main>

      <SiteFooter />
    </>
  );
}
