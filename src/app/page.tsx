'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  FaBolt,
  FaCompass,
  FaMobileScreenButton,
  FaPlay,
  FaRocket,
  FaShieldHalved,
} from 'react-icons/fa6';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ResourceCard } from '@/components/ResourceCard';
import { MotionHero, MotionReveal, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { fmt, fmtCompact } from '@/lib/seed-data';

export default function HomePage() {
  const { items, videos, lang } = useStore();

  const publishedResources = items.resources.filter((r) => r.published);
  const featuredResources = [
    ...publishedResources.filter((r) => r.featured),
    ...publishedResources.filter((r) => !r.featured),
  ].slice(0, 4);
  const publishedCourses = items.courses.filter((c) => c.published);
  const featuredCourses = [
    ...publishedCourses.filter((c) => c.featured),
    ...publishedCourses.filter((c) => !c.featured),
  ].slice(0, 2);
  const totalDownloads = items.resources.reduce((acc, r) => acc + r.downloads, 0) + 1000;
  const totalGuidesAndVideos =
    items.resources.length + items.tutorials.length + videos.length + 28;

  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-page-margin py-section-sm lg:py-section-lg">
          <div className="grid lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <MotionHero delay={0}>
                <div className="inline-flex items-center gap-2 self-start rounded-full bg-accent-soft text-on-accent-soft px-4 py-1.5 font-label">
                  <FaBolt className="w-3.5 h-3.5 shrink-0 text-brand-orange" />
                  <span className="text-label-md">কোনো লগইন ছাড়াই — সব ফ্রি গাইড এক জায়গায়</span>
                </div>
              </MotionHero>

              <MotionHero delay={0.08}>
                <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                  {lang === 'bn' ? (
                    <>
                      সহজ বাংলায় <span className="text-accent-text dark:text-brand-orange">AI টুলস</span> ও সাইবার সুরক্ষা শিখুন
                    </>
                  ) : (
                    <>
                      Learn <span className="text-accent-text dark:text-brand-orange">AI Tools</span> &amp; Cyber Safety in Simple Bangla
                    </>
                  )}
                </h1>
              </MotionHero>

              <MotionHero delay={0.16}>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
                  {lang === 'bn'
                    ? 'প্রতিদিন নতুন AI প্রম্পট, ফ্রি PDF গাইড, ধাপে ধাপে ভিডিও টিউটোরিয়াল এবং প্র্যাকটিক্যাল কোর্স — ইংরেজি জানা ছাড়াই নিজের মোবাইল দিয়েই শুরু করুন।'
                    : 'Daily AI prompts, free PDF guides, step-by-step video tutorials, and practical courses — start right from your mobile phone.'}
                </p>
              </MotionHero>

              <MotionHero delay={0.24}>
                <div className="flex flex-wrap items-center gap-gutter-md">
                  <Link
                    href="/resources"
                    className="btn-press inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-orange text-on-brand-orange px-gutter-xl py-3.5 font-label transition-opacity hover:opacity-90"
                  >
                    <FaCompass className="w-4 h-4 shrink-0" />
                    <span className="text-label-lg">
                      {lang === 'bn' ? 'ফ্রি রিসোর্স দেখুন' : 'Explore Free Resources'}
                    </span>
                  </Link>
                  <Link
                    href="/videos"
                    className="btn-press inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-gutter-xl py-3.5 font-label hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                  >
                    <FaPlay className="w-3.5 h-3.5 shrink-0 text-accent-text dark:text-brand-orange" />
                    <span className="text-label-lg">{lang === 'bn' ? 'ভিডিও দেখুন' : 'Watch Videos'}</span>
                  </Link>
                </div>
              </MotionHero>

              {/* Trust Stats Strip */}
              <MotionHero delay={0.32}>
                <div className="grid grid-cols-3 gap-gutter-md pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant max-w-xl">
                  <div>
                    <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {fmtCompact(totalDownloads)}
                    </div>
                    <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      রিসোর্স ব্যবহার
                    </div>
                  </div>
                  <div>
                    <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      {fmt(totalGuidesAndVideos)}+
                    </div>
                    <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      ফ্রি গাইড ও ভিডিও
                    </div>
                  </div>
                  <div>
                    <div className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      ১০০%
                    </div>
                    <div className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      সহজ বাংলায়
                    </div>
                  </div>
                </div>
              </MotionHero>
            </div>

            {/* Hero Visual Card — Floating & Interactive */}
            <MotionHero delay={0.18} className="lg:col-span-5">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                whileHover={{ y: -6, scale: 1.015 }}
                className="group bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-md hover:shadow-xl rounded-2xl p-gutter-md flex flex-col gap-gutter-md transition-shadow duration-300"
              >
                <Link href="/resources/google-ai-studio-voice-guide" className="block overflow-hidden rounded-xl">
                  <img
                    src="/images/hero-desk.png"
                    alt="Tools-X Bangla ক্রিয়েটর ওয়ার্কস্পেস"
                    className="w-full h-72 object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex items-center justify-between gap-gutter-md px-gutter-sm pb-gutter-xs">
                  <div>
                    <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-accent-text dark:text-brand-orange uppercase">
                      <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
                      সপ্তাহের সেরা গাইড
                    </span>
                    <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-0.5 group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
                      Google AI Studio বাংলা Voice গাইড
                    </h2>
                  </div>
                  <Link
                    href="/resources/google-ai-studio-voice-guide"
                    className="btn-press w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 hover:bg-brand-orange hover:text-on-brand-orange transition-colors"
                    aria-label="গাইডটি খুলুন"
                  >
                    <ArrowRight className="w-5 h-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.div>
            </MotionHero>
          </div>
        </section>

        {/* Guided Bento Strip */}
        <section className="max-w-7xl mx-auto px-page-margin pb-section-sm">
          <MotionStagger className="grid lg:grid-cols-3 gap-gutter-lg">
            <MotionStaggerItem>
              <Link
                href="/resources"
                className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg flex items-start gap-gutter-md h-full"
              >
                <span className="w-12 h-12 rounded-md bg-accent-soft text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                  <FaRocket className="w-5 h-5 shrink-0" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
                    AI টুলস শিখুন
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    ChatGPT, Gemini ও বাংলা ভয়েস — একদম শূন্য থেকে সহজ বাংলায়।
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0 text-light-on-surface-variant group-hover:text-accent-text mt-1 transition-transform group-hover:translate-x-1" />
              </Link>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <Link
                href="/tutorials"
                className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg flex items-start gap-gutter-md h-full"
              >
                <span className="w-12 h-12 rounded-md bg-success-soft text-success flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                  <FaShieldHalved className="w-5 h-5 shrink-0" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
                    ফোন ও ফেসবুক সুরক্ষা
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    হ্যাকিং, ভুয়া লিংক ও প্রতারণা থেকে পরিবারকে সুরক্ষিত রাখুন।
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0 text-light-on-surface-variant group-hover:text-accent-text mt-1 transition-transform group-hover:translate-x-1" />
              </Link>
            </MotionStaggerItem>

            <MotionStaggerItem>
              <Link
                href="/courses"
                className="group interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-lg flex items-start gap-gutter-md h-full"
              >
                <span className="w-12 h-12 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low text-accent-text dark:text-brand-orange flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                  <FaMobileScreenButton className="w-5 h-5 shrink-0" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface group-hover:text-accent-text dark:group-hover:text-brand-orange transition-colors">
                    মোবাইলে হাতে-কলমে কোর্স
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    কম্পিউটার ছাড়াই শুধু ফোন দিয়েই শিখুন, বিকাশ ও নগদে সহজ ভর্তি।
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 shrink-0 text-light-on-surface-variant group-hover:text-accent-text mt-1 transition-transform group-hover:translate-x-1" />
              </Link>
            </MotionStaggerItem>
          </MotionStagger>
        </section>

        {/* Curated Resources Section */}
        {featuredResources.length > 0 && (
          <section className="max-w-7xl mx-auto px-page-margin py-section-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <MotionReveal>
              <div className="flex flex-wrap items-end justify-between gap-gutter-md mb-gutter-xl">
                <div>
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    রিসোর্স লাইব্রেরি
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                    বাছাই করা <span className="text-accent-text dark:text-brand-orange">ফ্রি রিসোর্স</span>
                  </h2>
                </div>
                <Link
                  href="/resources"
                  className="btn-press inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-5 py-2.5 font-label text-label-md hover:border-light-primary dark:hover:border-dark-primary transition-colors"
                >
                  <span className="text-label-md">সব রিসোর্স</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </MotionReveal>

            <MotionStagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {featuredResources.map((item) => (
                <MotionStaggerItem key={item.id} className="h-full">
                  <ResourceCard item={item} badgeLabel="ফ্রি PDF" />
                </MotionStaggerItem>
              ))}
            </MotionStagger>
          </section>
        )}

        {/* Courses & Founder Highlight Band */}
        <section className="max-w-7xl mx-auto px-page-margin py-section-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <MotionReveal>
            <div className="grid lg:grid-cols-12 gap-gutter-lg items-stretch">
              <div className="lg:col-span-7 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-xl flex flex-col justify-between gap-gutter-lg">
                <div>
                  <span className="font-label text-label-md text-accent-text dark:text-brand-orange">
                    প্রিমিয়াম কোর্স
                  </span>
                  <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                    গভীরভাবে শিখুন <span className="text-accent-text dark:text-brand-orange">হাতে-কলমে</span>
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 max-w-prose">
                    AI মাস্টারকোর্স, সাইবার সিকিউরিটি বেসিকস এবং মোবাইল কনটেন্ট ক্রিয়েশন — বিকাশ ও নগদে সহজ ভর্তি।
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-gutter-md">
                  {featuredCourses.map((course, idx) => (
                    <Link
                      key={course.id}
                      href={`/courses/${course.slug}`}
                      className="interactive-card bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-xl p-gutter-md border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary"
                    >
                      <span
                        className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${idx === 0
                            ? 'text-on-accent-soft bg-accent-soft'
                            : 'text-on-success-soft bg-success-soft'
                          }`}
                      >
                        {course.duration}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mt-2">
                        {course.title}
                      </h3>
                      <p className="font-label text-label-lg text-accent-text dark:text-brand-orange mt-2 tabular-nums">
                        ৳{fmt(course.price)}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-light-inverse-surface text-light-inverse-on-surface dark:bg-dark-surface-container-high dark:text-dark-on-surface rounded-2xl p-gutter-xl flex flex-col justify-between gap-gutter-lg">
                <div className="flex items-center gap-gutter-md">
                  <img
                    src="/images/founder-tausif.webp"
                    alt="Tausif Ahmed"
                    className="w-16 h-16 rounded-full object-cover border-2 border-brand-orange shrink-0"
                  />
                  <div>
                    <h3 className="font-title text-title-lg">Tausif Ahmed</h3>
                    <p className="font-label text-label-md opacity-80">নির্মাতা, Tools-X Bangla</p>
                  </div>
                </div>
                <p className="font-body text-body-md opacity-90 text-pretty">
                  “প্রতিটি টুল নিজে যাচাই করে সহজ বাংলায় সাজাই, যাতে মোবাইল হাতে একজন শিক্ষার্থীও প্রথমবারেই কাজটা করতে পারে।”
                </p>
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <Link
                    href="/about#founder"
                    className="btn-press inline-flex items-center gap-gutter-xs rounded-full bg-brand-orange text-on-brand-orange px-5 py-2.5 font-label text-label-md hover:opacity-90"
                  >
                    <span className="text-label-md">আমার গল্প পড়ুন</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                  <Link
                    href="/links"
                    className="btn-press inline-flex items-center gap-gutter-xs rounded-full border border-light-outline dark:border-dark-outline px-5 py-2.5 font-label text-label-md hover:opacity-80"
                  >
                    <span className="text-label-md">সব প্ল্যাটফর্ম</span>
                  </Link>
                </div>
              </div>
            </div>
          </MotionReveal>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
