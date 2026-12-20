'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, Eye, FolderOpen, GraduationCap } from 'lucide-react';
import { FaFacebook, FaGlobe, FaInstagram, FaTelegram, FaTiktok, FaYoutube } from 'react-icons/fa6';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionHero, MotionStagger, MotionStaggerItem } from '@/components/Motion';
import { useStore } from '@/lib/store';
import { fmtCompact } from '@/lib/seed-data';

function LinkIcon({ slug }: { slug: string }) {
  if (slug.includes('telegram')) return <FaTelegram className="w-6 h-6 shrink-0" />;
  if (slug.includes('facebook')) return <FaFacebook className="w-6 h-6 shrink-0" />;
  if (slug.includes('youtube')) return <FaYoutube className="w-6 h-6 shrink-0 text-brand-orange" />;
  if (slug.includes('instagram')) return <FaInstagram className="w-6 h-6 shrink-0" />;
  if (slug.includes('tiktok')) return <FaTiktok className="w-6 h-6 shrink-0" />;
  if (slug.includes('free-tools')) return <FolderOpen className="w-6 h-6 shrink-0" />;
  if (slug.includes('course')) return <GraduationCap className="w-6 h-6 shrink-0" />;
  return <FaGlobe className="w-6 h-6 shrink-0" />;
}

export default function LinksHubPage() {
  const { items, incrementView } = useStore();
  const links = items.links.filter((l) => l.published);

  return (
    <>
      <SiteHeader />

      <main className="flex-1 max-w-3xl w-full mx-auto px-page-margin py-section-sm">
        <MotionHero>
          <div className="text-center flex flex-col items-center gap-gutter-sm mb-gutter-xl">
            <img
              src="/images/logo.png"
              alt="Tools-X Bangla লোগো"
              className="w-20 h-20 rounded-full object-cover border-2 border-brand-orange shadow-sm"
            />
            <span className="font-label text-label-md text-accent-text dark:text-brand-orange mt-2">
              @toolsxbangla · লিংক হাব
            </span>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              গুরুত্বপূর্ণ <span className="text-accent-text dark:text-brand-orange">লিংক</span>
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
              Tools-X Bangla-র সব প্ল্যাটফর্ম ও রিসোর্স এক জায়গায়।
            </p>
          </div>
        </MotionHero>

        <MotionStagger className="flex flex-col gap-gutter-md">
          {links.map((lk) => {
            const targetUrl = lk.links[0]?.url || '/';
            const isInternal = targetUrl.startsWith('/');

            const inner = (
              <>
                <span
                  className={`w-12 h-12 rounded-md flex items-center justify-center shrink-0 ${
                    lk.slug.includes('free-tools')
                      ? 'bg-accent-soft text-on-accent-soft'
                      : lk.slug.includes('course')
                      ? 'bg-brand-orange text-on-brand-orange'
                      : 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  }`}
                >
                  <LinkIcon slug={lk.slug} />
                </span>
                <div className="flex-1 min-w-0">
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {lk.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {lk.desc}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low px-2.5 py-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <Eye className="w-3.5 h-3.5" />
                    {fmtCompact(lk.views)}
                  </span>
                  {isInternal ? (
                    <ArrowRight className="w-5 h-5 shrink-0 text-light-on-surface-variant" />
                  ) : (
                    <ExternalLink className="w-5 h-5 shrink-0 text-light-on-surface-variant" />
                  )}
                </div>
              </>
            );

            const cls =
              'interactive-card bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm rounded-xl p-gutter-md flex items-center gap-gutter-md hover:border-light-primary dark:hover:border-dark-primary';

            return (
              <MotionStaggerItem key={lk.id}>
                {isInternal ? (
                  <Link href={targetUrl} onClick={() => incrementView('links', lk.id)} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => incrementView('links', lk.id)}
                    className={cls}
                  >
                    {inner}
                  </a>
                )}
              </MotionStaggerItem>
            );
          })}
        </MotionStagger>
      </main>

      <SiteFooter />
    </>
  );
}
