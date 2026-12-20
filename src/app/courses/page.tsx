'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Users } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionHero, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { fmt } from '@/lib/seed-data';

export default function CoursesPage() {
  const { items, enrollments } = useStore();
  const courses = items.courses.filter((c) => c.published);
  const totalStudents = 320 + enrollments.length;

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section-sm">
        <MotionHero>
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                কোর্স
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                গভীরভাবে <span className="text-accent-text dark:text-brand-orange">শিখুন</span>
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-prose">
                সাজানো কারিকুলাম, প্র্যাকটিস প্রজেক্ট আর লাইফটাইম অ্যাক্সেস — মোবাইল থেকেই সম্পন্ন করুন।
              </p>
            </div>

            <span className="inline-flex items-center gap-2 font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2 rounded-full">
              <Users className="w-5 h-5 shrink-0 text-accent-text dark:text-brand-orange" />
              <span className="tabular-nums">{fmt(totalStudents)}+ শিক্ষার্থী ভর্তি হয়েছেন</span>
            </span>
          </div>
        </MotionHero>

        <MotionStagger className="grid md:grid-cols-3 gap-gutter-lg mt-gutter-xl items-stretch">
          {courses.map((course, idx) => (
            <MotionStaggerItem key={course.id} className="h-full">
              <article className="interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
                <div className="flex flex-col gap-gutter-md">
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="w-full h-48 object-cover rounded-xl"
                    />
                  ) : (
                    <div className="w-full h-48 rounded-xl bg-light-inverse-surface text-light-inverse-on-surface p-gutter-lg flex flex-col justify-between">
                      <span className="font-label text-label-sm bg-brand-orange text-on-brand-orange px-3 py-1 rounded-full self-start">
                        Mobile Content
                      </span>
                      <span className="font-headline text-headline-md">{course.coverTitle}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-label text-label-sm px-3 py-1 rounded-full ${
                        idx === 0
                          ? 'bg-accent-soft text-on-accent-soft'
                          : idx === 1
                          ? 'bg-success-soft text-on-success-soft'
                          : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {course.category}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {course.duration}
                    </span>
                  </div>

                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {course.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {course.desc}
                  </p>

                  <ul className="space-y-2 font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm">
                    {course.features.slice(0, 3).map((feat, fi) => (
                      <li key={fi} className="flex items-center gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            idx === 1 ? 'text-success' : 'text-accent-text dark:text-brand-orange'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <footer className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <div>
                    <span className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      ৳{fmt(course.price)}
                    </span>
                    {course.oldPrice > 0 && (
                      <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant line-through ml-2 tabular-nums">
                        ৳{fmt(course.oldPrice)}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/courses/${course.slug}`}
                    className={`btn-press inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 font-label text-label-md hover:opacity-90 ${
                      idx === 0
                        ? 'bg-brand-orange text-on-brand-orange'
                        : 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    }`}
                  >
                    <span>ভর্তি হোন</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </footer>
              </article>
            </MotionStaggerItem>
          ))}
        </MotionStagger>
      </main>

      <SiteFooter />
    </>
  );
}
