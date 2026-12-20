'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Eye } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { PaidAccessBox } from '@/components/PaidAccessBox';
import { useStore } from '@/lib/store';
import { bn, fmt, fmtCompact } from '@/lib/seed-data';

export default function CourseDetailCheckoutPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';
  const { items, incrementView } = useStore();
  const viewCounted = useRef(false);

  const course = useMemo(
    () => items.courses.find((c) => c.slug === slug || c.id === slug),
    [items.courses, slug]
  );

  useEffect(() => {
    if (course && !viewCounted.current) {
      viewCounted.current = true;
      incrementView('courses', course.id);
    }
  }, [course, incrementView]);

  if (!course) {
    return (
      <>
        <SiteHeader />
        <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-lg text-center">
          <h1 className="font-headline text-headline-lg">কোর্সটি পাওয়া যায়নি</h1>
          <Link
            href="/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-orange text-on-brand-orange px-6 py-3 font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" />
            সব কোর্সে ফিরে যান
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  const discountPct =
    course.oldPrice > course.price
      ? Math.round(((course.oldPrice - course.price) / course.oldPrice) * 100)
      : 0;

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-section-sm">
        <div className="flex items-center justify-between gap-gutter-md mb-gutter-xl">
          <Link
            href="/courses"
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>সব কোর্স</span>
          </Link>
          <span className="font-label text-label-md bg-accent-soft text-on-accent-soft px-3.5 py-1 rounded-full">
            ব্যাচ খোলা আছে
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Curriculum & Details */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
            <div>
              <span className="font-label text-label-md text-accent-text dark:text-brand-orange inline-flex items-center gap-2">
                <span>{course.category} · {course.duration}</span>
                <span className="inline-flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  · <Eye className="w-4 h-4" /> {fmtCompact(course.views)} ভিজিট
                </span>
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-2">
                {course.title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3">
                {course.desc}
              </p>
            </div>

            {course.coverImage ? (
              <img
                src={course.coverImage}
                alt={course.title}
                className="w-full h-64 object-cover rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant"
              />
            ) : (
              <div className="w-full h-64 rounded-2xl bg-light-inverse-surface text-light-inverse-on-surface p-gutter-xl flex flex-col justify-between">
                <span className="font-label text-label-sm bg-brand-orange text-on-brand-orange px-3 py-1 rounded-full self-start">
                  {course.category}
                </span>
                <span className="font-headline text-headline-lg">{course.coverTitle}</span>
              </div>
            )}

            {/* Features */}
            <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg">
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mb-4">
                যা যা পাবেন
              </h2>
              <div className="grid sm:grid-cols-2 gap-gutter-md font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {course.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-accent-text dark:text-brand-orange mt-1" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Modules */}
            {course.modules && course.modules.length > 0 && (
              <section className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  কোর্স মডিউলসমূহ
                </h2>
                <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  {course.modules.map((mod, idx) => (
                    <div key={idx} className="py-3 flex items-center justify-between gap-4">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {mod.title}
                      </span>
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums shrink-0">
                        {mod.lessons}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Sticky bKash/Nagad Enrollment Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-baseline justify-between pb-gutter-md border-b border-light-outline-variant dark:border-dark-outline-variant">
              <div>
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  কোর্স ফি
                </span>
                <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  ৳{fmt(course.price)}
                </span>
                {course.oldPrice > 0 && (
                  <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through ml-2 tabular-nums">
                    ৳{fmt(course.oldPrice)}
                  </span>
                )}
              </div>
              {discountPct > 0 && (
                <span className="font-label text-label-sm bg-success-soft text-on-success-soft px-3 py-1 rounded-full">
                  {bn(discountPct)}% ছাড়
                </span>
              )}
            </div>

            <PaidAccessBox
              itemId={course.id}
              itemTitle={course.title}
              targetType="courses"
              price={course.price}
              oldPrice={course.oldPrice}
            />
          </aside>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
