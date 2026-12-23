'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { AuthCard } from '@/components/AuthCard';
import { useStore } from '@/lib/store';

export default function LoginPage() {
  const router = useRouter();
  const { currentUserEmail, lang } = useStore();
  const bn = lang === 'bn';

  useEffect(() => {
    if (currentUserEmail) {
      router.replace('/');
    }
  }, [currentUserEmail, router]);

  return (
    <>
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-page-margin py-section-sm">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Brand pitch column (hidden on small screens, clean international SaaS look) */}
          <div className="lg:col-span-5 hidden lg:flex flex-col gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              {bn ? 'হোমপেজে ফিরে যান' : 'Back to home'}
            </Link>
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface leading-tight">
              {bn
                ? 'সহজ বাংলায় AI শেখা ও প্রিমিয়াম রিসোর্সে এক ক্লিকেই অ্যাক্সেস'
                : 'Learn AI in simple Bangla with instant access'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {bn
                ? 'অ্যাকাউন্ট খুলতে কোনো ইমেইল ভেরিফিকেশন লাগবে না। সরাসরি সাইন আপ করে আপনার কোর্স ও রিসোর্স আনলক করুন।'
                : 'No email verification hassle. Create your account in seconds and unlock courses and resources immediately.'}
            </p>
            <div className="flex flex-col gap-3 pt-2">
              <div className="flex items-center gap-3 text-body-md font-label text-label-md">
                <span className="w-8 h-8 rounded-xl bg-brand-orange/15 text-accent-text dark:text-brand-orange flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </span>
                <span>{bn ? 'তাৎক্ষণিক অ্যাকাউন্ট তৈরি ও লগইন' : 'Instant signup & login'}</span>
              </div>
              <div className="flex items-center gap-3 text-body-md font-label text-label-md">
                <span className="w-8 h-8 rounded-xl bg-success-soft text-on-success-soft flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span>{bn ? 'বিকাশ ও নগদে নিরাপদ এনরোলমেন্ট' : 'Verified bKash & Nagad enrollment'}</span>
              </div>
              <div className="flex items-center gap-3 text-body-md font-label text-label-md">
                <span className="w-8 h-8 rounded-xl bg-accent-soft text-on-accent-soft flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span>{bn ? 'প্রতিদিন নতুন AI প্রম্পট ও গাইড' : 'Daily AI prompts & practical guides'}</span>
              </div>
            </div>
          </div>

          {/* Auth card */}
          <div className="lg:col-span-7 w-full max-w-md mx-auto">
            <AuthCard
              initialMode="login"
              onSuccess={() => {
                router.push('/');
              }}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
