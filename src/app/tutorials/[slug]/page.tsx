'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Eye, PlayCircle } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/lib/store';
import { bn, fmt } from '@/lib/seed-data';

export default function TutorialDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const { items, incrementView } = useStore();
  const counted = useRef(false);

  const tut = useMemo(
    () => items.tutorials.find((t) => t.slug === slug || t.id === slug),
    [items.tutorials, slug]
  );

  useEffect(() => {
    if (tut && !counted.current) {
      counted.current = true;
      incrementView('tutorials', tut.id);
    }
  }, [tut, incrementView]);

  if (!tut) {
    return (
      <>
        <SiteHeader />
        <main className="flex-1 max-w-4xl w-full mx-auto px-page-margin py-section-lg text-center">
          <h1 className="font-headline text-headline-lg">টিউটোরিয়ালটি পাওয়া যায়নি</h1>
          <Link
            href="/tutorials"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-6 py-3 font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            সব টিউটোরিয়ালে ফিরে যান
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const lines = tut.content.split('\n').map((l) => l.trim()).filter(Boolean);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 max-w-4xl w-full mx-auto px-page-margin py-section-sm">
        <Link
          href="/tutorials"
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface mb-gutter-lg"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>সব টিউটোরিয়াল</span>
        </Link>

        <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-md">
          <span className="font-label text-label-md bg-accent-soft text-on-accent-soft px-3.5 py-1 rounded-full">
            {tut.category}
          </span>
          <span className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Clock className="w-4 h-4" /> {tut.duration}
          </span>
          <span className="inline-flex items-center gap-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <Eye className="w-4 h-4" /> {fmt(tut.views)} ভিউ
          </span>
        </div>

        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          {tut.title}
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3">
          {tut.desc}
        </p>

        <section className="mt-gutter-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent-text dark:text-brand-orange" />
            <h2 className="font-headline text-headline-md">ধাপে ধাপে নির্দেশনা</h2>
          </div>

          <div className="flex flex-col gap-3">
            {lines.map((line, i) => {
              if (line.startsWith('## ')) {
                return (
                  <h3 key={i} className="font-title text-title-lg mt-3">
                    {line.slice(3)}
                  </h3>
                );
              }
              if (line.startsWith('- ')) {
                return (
                  <div key={i} className="flex items-start gap-2.5 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-text mt-1" />
                    <span>{line.slice(2)}</span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(line)) {
                const num = line.match(/^(\d+)\./)?.[1] || String(i + 1);
                return (
                  <div key={i} className="flex items-start gap-3 font-body text-body-md">
                    <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md flex items-center justify-center shrink-0">
                      {bn(num)}
                    </span>
                    <span className="pt-0.5">{line.replace(/^\d+\.\s+/, '')}</span>
                  </div>
                );
              }
              return (
                <p key={i} className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {line}
                </p>
              );
            })}
          </div>

          {tut.videoUrl && (
            <div className="pt-4 mt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <a
                href={
                  tut.youtubeVideoUrl ||
                  tut.facebookVideoUrl ||
                  (tut.videoUrl.startsWith('http') ? tut.videoUrl : 'https://www.youtube.com')
                }
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-6 py-3 font-label text-label-md hover:opacity-90"
              >
                <PlayCircle className="w-5 h-5" />
                <span>প্ল্যাটফর্মে ভিডিও দেখুন</span>
              </a>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
