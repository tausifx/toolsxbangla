'use client';

import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { FaAward, FaBookOpenReader, FaFolderOpen, FaShieldHalved } from 'react-icons/fa6';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { useStore } from '@/lib/store';
import { bn, fmtCompact } from '@/lib/seed-data';

const FAQS = [
  {
    q: 'ফ্রি রিসোর্সগুলো কি সত্যিই সম্পূর্ণ ফ্রি?',
    a: 'হ্যাঁ। প্রতিটি রিসোর্স খুলে "ফ্রিতে আনলক ও ডাউনলোড" চাপলেই ডাউনলোড ও লিংক আনলক হয়ে যাবে — কোনো পেমেন্ট লাগবে না।',
  },
  {
    q: 'কোর্সে ভর্তি হবো কীভাবে?',
    a: 'পছন্দের কোর্স খুলে নাম, মোবাইল নম্বর ও ইমেইল দিয়ে আবেদন করুন। বিকাশ/নগদ পেমেন্টের নির্দেশনা আপনার মোবাইলে জানানো হবে।',
  },
  {
    q: 'কোর্স কি মোবাইল দিয়ে করা যাবে?',
    a: 'অবশ্যই। সব লেসন মোবাইল-ফ্রেন্ডলি করে বানানো, কম্পিউটার বাধ্যতামূলক নয়।',
  },
  {
    q: 'আমি একদম নতুন, কোথা থেকে শুরু করবো?',
    a: 'প্রথমে ফ্রি রিসোর্স আর টিউটোরিয়াল দেখুন। তারপর আগ্রহ অনুযায়ী একটি কোর্স বেছে নিন — সবই শূন্য থেকে সাজানো।',
  },
];

export default function AboutFounderPage() {
  const { items, videos } = useStore();
  const totalDownloads = items.resources.reduce((s, r) => s + r.downloads, 0);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section-sm">
        {/* About Hero */}
        <section className="max-w-3xl">
          <span className="font-label text-label-md text-accent-text dark:text-brand-orange uppercase tracking-wider">
            আমাদের কথা
          </span>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface dark:text-dark-on-surface mt-2">
            টেক শেখা হোক <span className="text-accent-text dark:text-brand-orange">সবার জন্য</span>
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mt-4 max-w-prose">
            Tools-X Bangla শুরু হয়েছিল একটি সহজ ভাবনা থেকে — AI টুলস আর টেকের জ্ঞান ইংরেজি না জানলেও যেন সবার কাছে পৌঁছায়। তাই প্রতিটি গাইড সহজ বাংলায়, ধাপে ধাপে, আর বেশিরভাগই সম্পূর্ণ ফ্রি।
          </p>
        </section>

        {/* 4 Pillars Grid */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md mt-gutter-xl">
          <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary transition-colors">
            <span className="w-12 h-12 rounded-xl bg-accent-soft text-brand-orange flex items-center justify-center">
              <FaFolderOpen className="w-5 h-5 shrink-0" />
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-2">
              ফ্রি রিসোর্স
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              গাইড, টেমপ্লেট আর টুলের লিস্ট — পেমেন্ট ছাড়াই সবার জন্য।
            </p>
          </div>

          <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary transition-colors">
            <span className="w-12 h-12 rounded-xl bg-accent-soft text-brand-orange flex items-center justify-center">
              <FaBookOpenReader className="w-5 h-5 shrink-0" />
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-2">
              সহজ বাংলা
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              কঠিন শব্দ ছাড়া, উদাহরণ দিয়ে বোঝানো প্রতিটি ধাপ।
            </p>
          </div>

          <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary transition-colors">
            <span className="w-12 h-12 rounded-xl bg-accent-soft text-brand-orange flex items-center justify-center">
              <FaAward className="w-5 h-5 shrink-0" />
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-2">
              যাচাই করা টুল
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              নিজে ব্যবহার করে দেখা টুলই শুধু সাজেস্ট করা হয়।
            </p>
          </div>

          <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg flex flex-col gap-gutter-sm hover:border-light-primary transition-colors">
            <span className="w-12 h-12 rounded-xl bg-success-soft text-success flex items-center justify-center">
              <FaShieldHalved className="w-5 h-5 shrink-0" />
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-2">
              নিরাপত্তা আগে
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              প্রতিটি টিপসের সাথে অ্যাকাউন্ট ও তথ্য সুরক্ষার সতর্কতা।
            </p>
          </div>
        </section>

        {/* Impact Metrics Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 mt-gutter-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl overflow-hidden">
          <div className="p-gutter-lg lg:p-gutter-xl">
            <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {bn(items.resources.length)}
              <span className="text-accent-text dark:text-brand-orange">+</span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              প্রকাশিত রিসোর্স ও গাইড
            </p>
          </div>
          <div className="p-gutter-lg lg:p-gutter-xl border-t sm:border-t-0 sm:border-l border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {bn(videos.length)}
              <span className="text-accent-text dark:text-brand-orange">+</span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              ভিডিও টিউটোরিয়াল
            </p>
          </div>
          <div className="p-gutter-lg lg:p-gutter-xl border-t sm:border-t-0 sm:border-l border-light-outline-variant dark:border-dark-outline-variant">
            <div className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {fmtCompact(totalDownloads)}
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              মোট রিসোর্স ব্যবহার
            </p>
          </div>
        </section>

        {/* Founder Section */}
        <section
          id="founder"
          className="mt-section-sm pt-gutter-xl border-t border-light-outline-variant dark:border-dark-outline-variant"
        >
          <div className="mb-gutter-lg">
            <span className="font-label text-label-md text-accent-text dark:text-brand-orange">
              আমার কথা
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
              আমি <span className="text-accent-text dark:text-brand-orange">Tausif Ahmed</span>
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Tools-X Bangla-র নির্মাতা ও পরিচালক
            </p>
          </div>

          <div className="grid lg:grid-cols-[320px_1fr] gap-gutter-xl items-start">
            <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg text-center flex flex-col items-center">
              <img
                src="/images/founder-tausif.webp"
                alt="Tausif Ahmed"
                className="w-40 h-40 rounded-full object-cover border-2 border-brand-orange"
              />
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface mt-5">
                Tausif Ahmed
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                নির্মাতা, Tools-X Bangla
              </p>
              <span className="font-mono text-mono-sm text-accent-text dark:text-brand-orange mt-1">
                @toolsxbangla
              </span>
              <div className="flex flex-col gap-gutter-sm w-full mt-gutter-lg">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-brand-orange text-on-brand-orange px-gutter-lg py-3 font-label text-label-lg hover:opacity-90 transition-opacity"
                >
                  <span>যোগাযোগ করুন</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
                <Link
                  href="/links"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline px-gutter-lg py-3 font-label text-label-lg hover:border-light-primary transition-colors"
                >
                  <span>সব প্ল্যাটফর্ম</span>
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <div className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-2xl p-gutter-lg lg:p-gutter-xl space-y-4">
                <h3 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  কেন Tools-X Bangla?
                </h3>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  প্রতিদিন নতুন AI টুল আসছে, কিন্তু বেশিরভাগ গাইড ইংরেজিতে — আর অনেকের কাছেই সেটাই সবচেয়ে বড় বাধা। আমি নিজে যখন এই টুলগুলো শিখছিলাম, বারবার মনে হয়েছে: বাংলায় সহজ করে কেউ বুঝিয়ে দিলে কত সময় বাঁচতো!
                </p>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  সেই ভাবনা থেকেই Tools-X Bangla। এখানে প্রতিটি রিসোর্স নিজে যাচাই করে, ধাপে ধাপে বিস্তারিতসহ সাজাই — যাতে মোবাইল হাতে একজন শিক্ষার্থীও প্রথমবারেই কাজটা করে ফেলতে পারে।
                </p>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  সাইবার সিকিউরিটি আমার আরেকটি বড় মনোযোগের জায়গা। ফেসবুক হ্যাক, ভুয়া লিংক, OTP প্রতারণা — এসব থেকে পরিবারের সবাইকে বাঁচানো যায় শুধু সচেতনতা দিয়ে। সেই সচেতনতাই ছড়িয়ে দিতে চাই প্রতিটি ভিডিও আর গাইডে।
                </p>
                <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  আপনার কোনো টুল শেখার ইচ্ছা থাকলে, বা কোনো গাইড দরকার হলে — নির্দ্বিধায় লিখুন। আপনাদের প্রশ্ন থেকেই পরের রিসোর্স তৈরি হয়।
                </p>
              </div>

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-2xl p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
                <div>
                  <h4 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    কথা বলতে চান?
                  </h4>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    প্রশ্ন, পরামর্শ বা নতুন টুলের অনুরোধ — সবই স্বাগতম।
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary px-gutter-lg py-3 font-label text-label-lg shrink-0 hover:opacity-90 transition-opacity"
                >
                  <span>বার্তা পাঠান</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="mt-section-sm max-w-3xl">
          <span className="font-label text-label-md text-accent-text dark:text-brand-orange">
            জিজ্ঞাসা
          </span>
          <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface mt-1">
            সাধারণ <span className="text-accent-text dark:text-brand-orange">প্রশ্ন</span>
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            মনে প্রশ্ন থাকলে আগে এখানে দেখে নিন।
          </p>

          <div className="flex flex-col gap-gutter-sm mt-gutter-lg">
            {FAQS.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-md"
              >
                <summary className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface cursor-pointer flex items-center justify-between gap-4 list-none">
                  <span>{faq.q}</span>
                  <ChevronDown className="w-5 h-5 shrink-0 text-accent-text dark:text-brand-orange" />
                </summary>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-3">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Dark CTA Band */}
        <section className="mt-section-sm bg-light-inverse-surface text-light-inverse-on-surface dark:bg-dark-surface-container-high dark:text-dark-on-surface rounded-2xl p-gutter-lg lg:p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
          <div className="max-w-xl">
            <span className="font-label text-label-md text-brand-orange">শুরু করুন আজই</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg mt-1">
              নতুন টুল শিখতে চান সহজ বাংলায়?
            </h2>
            <p className="font-body text-body-md opacity-80 mt-2">
              ফ্রি গাইড ডাউনলোড করুন অথবা চলমান কোর্সে যোগ দিন।
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm shrink-0">
            <Link
              href="/resources"
              className="inline-flex items-center gap-gutter-sm rounded-full bg-brand-orange text-on-brand-orange px-gutter-lg py-3 font-label text-label-lg hover:opacity-90 transition-opacity"
            >
              <span>ফ্রি রিসোর্স দেখুন</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline dark:border-dark-outline px-gutter-lg py-3 font-label text-label-lg hover:bg-light-secondary transition-colors"
            >
              <span>কোর্সগুলো দেখুন</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
